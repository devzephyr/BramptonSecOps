"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  approveWithPasskey,
  DeskApiError,
  fetchCase,
  fetchCases,
  fetchDirectory,
  fetchLoads,
  fetchNotifications,
  markNotificationRead,
  patchOob,
  postLoadStatus,
  revokeCase,
  submitCase,
  type Contact,
  type SessionUser,
} from "@/lib/desk-client";
import { REQUEST_FIELDS, type DeskCase, type Load, type Note, type Role } from "@/preview/data";

const CASE_STAFF: Role[] = ["supplier", "logistics", "admin"];

const URL_TABS = ["board", "fleet", "request", "load", "directory", "records", "receipt", "team"] as const;
type LogisticsTab = (typeof URL_TABS)[number];
type Draft = {
  requestType: string;
  contactId: string;
  loadId: string;
  rawText: string;
  requested: Record<string, string>;
};

type Store = {
  user: SessionUser;
  cases: DeskCase[];
  loads: Load[];
  notes: Note[];
  contacts: Contact[];
  caseId: string | null;
  openCase: (id: string) => void;
  closeCase: () => void;
  receiptToken: string | null;
  openReceipt: (token: string) => void;
  draft: Draft;
  setDraft: (patch: Partial<Draft>) => void;
  submitDraft: () => Promise<DeskCase | null>;
  submitError: string | null;
  saveOob: (caseId: string, patch: { index?: number; note?: string }) => Promise<string | null>;
  approve: (caseId: string) => Promise<string | null>;
  revoke: (caseId: string) => Promise<string | null>;
  passkeyError: string | null;
  pushStatus: (loadId: string, status: string) => Promise<string | null>;
  dismissNote: (id: string) => Promise<void>;
  refreshRemote: () => Promise<void>;
  refreshDirectory: () => Promise<void>;
  logisticsTab: LogisticsTab;
  setLogisticsTab: (tab: LogisticsTab) => void;
  ready: boolean;
};

const Ctx = createContext<Store | null>(null);

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function StoreProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  const [cases, setCases] = useState<DeskCase[]>([]);
  const [loads, setLoads] = useState<Load[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [receiptToken, setReceiptToken] = useState<string | null>(null);
  const [passkeyError, setPasskeyError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [logisticsTab, setLogisticsTab] = useState<LogisticsTab>("board");

  // Keep the logistics tab in ?tab= so a view can be shared and survives a refresh.
  // The receipt tab needs a token held in memory, so it is not restored from the URL.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("tab");
    if (fromUrl && fromUrl !== "receipt" && (URL_TABS as readonly string[]).includes(fromUrl)) {
      setLogisticsTab(fromUrl as LogisticsTab);
    }
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (logisticsTab === "board" || logisticsTab === "receipt") url.searchParams.delete("tab");
    else url.searchParams.set("tab", logisticsTab);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [logisticsTab]);
  const [ready, setReady] = useState(false);
  const [draft, setDraftState] = useState<Draft>({
    requestType: "bank_change",
    contactId: "",
    loadId: "",
    rawText: "",
    requested: {},
  });

  const caseStaff = CASE_STAFF.includes(user.role as Role);
  const mountedRef = useRef(true);
  const submittingDraftRef = useRef(false);

  const refreshRemote = useCallback(async () => {
    try {
      const [remoteLoads, remoteNotes, remoteCases] = await Promise.all([
        fetchLoads(),
        fetchNotifications(),
        caseStaff ? fetchCases() : Promise.resolve([]),
      ]);
      if (!mountedRef.current) return;
      setLoads(remoteLoads);
      setNotes(remoteNotes);
      setCases(remoteCases);
    } catch (error) {
      if (error instanceof DeskApiError && error.status === 401 && typeof window !== "undefined") {
        window.location.assign("/sign-in");
      }
      // Preserve last known state on transient network or server failures.
    } finally {
      if (mountedRef.current) setReady(true);
    }
  }, [caseStaff]);

  const refreshDirectory = useCallback(async () => {
    if (!caseStaff) return;
    try {
      const next = await fetchDirectory();
      if (mountedRef.current) setContacts(next);
    } catch (error) {
      if (error instanceof DeskApiError && error.status === 401 && typeof window !== "undefined") {
        window.location.assign("/sign-in");
      }
    }
  }, [caseStaff]);

  useEffect(() => {
    mountedRef.current = true;
    void refreshRemote();
    void refreshDirectory();
    const timer = window.setInterval(() => {
      if (!document.hidden) void refreshRemote();
    }, 15000);
    const onVisible = () => {
      if (!document.hidden) void refreshRemote();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      mountedRef.current = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshDirectory, refreshRemote]);

  const replaceCase = useCallback((updated: DeskCase) => {
    setCases((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)));
  }, []);

  const openCase = useCallback((id: string) => {
    setPasskeyError(null);
    setCaseId(id);
    setLogisticsTab("board");
  }, []);

  useEffect(() => {
    if (!caseId || !caseStaff) return;
    if (cases.some((entry) => entry.id === caseId)) return;
    let live = true;
    void fetchCase(caseId).then((fetched) => {
      if (!live || !fetched) return;
      setCases((current) =>
        current.some((entry) => entry.id === fetched.id) ? current : [fetched, ...current],
      );
    });
    return () => {
      live = false;
    };
  }, [caseId, caseStaff, cases]);

  const api = useMemo<Store>(() => {
    const role = user.role as Role;
    return {
      user,
      cases,
      loads,
      notes,
      contacts,
      caseId,
      openCase,
      closeCase: () => setCaseId(null),
      receiptToken,
      openReceipt: (token) => {
        setReceiptToken(token);
        setCaseId(null);
        setLogisticsTab("receipt");
      },
      draft,
      setDraft: (patch) => setDraftState((current) => ({ ...current, ...patch })),
      submitDraft: async () => {
        if (!CASE_STAFF.includes(role)) return null;
        if (submittingDraftRef.current) return null;
        setSubmitError(null);
        if (!draft.contactId) {
          setSubmitError("Pick a counterparty from the directory first.");
          return null;
        }
        const needsLoad = Boolean(REQUEST_FIELDS[draft.requestType]?.some((f) =>
          f === "dock" || f === "destination" || f === "seal" || f === "carrier",
        ));
        if (needsLoad && !draft.loadId) {
          setSubmitError("Pick the load this change applies to.");
          return null;
        }
        submittingDraftRef.current = true;
        try {
          const created = await submitCase({
            requestType: draft.requestType,
            contactId: draft.contactId,
            loadId: needsLoad ? draft.loadId : null,
            rawText: draft.rawText,
            requested: REQUEST_FIELDS[draft.requestType]
              ? Object.fromEntries(REQUEST_FIELDS[draft.requestType].map((key) => [key, draft.requested[key] ?? ""]))
              : draft.requested,
          });
          setCases((current) => [created, ...current.filter((item) => item.id !== created.id)]);
          setDraftState((current) => ({ ...current, rawText: "", requested: {}, loadId: "" }));
          return created;
        } catch (err) {
          setSubmitError(messageOf(err, "Could not submit."));
          return null;
        } finally {
          submittingDraftRef.current = false;
        }
      },
      saveOob: async (id, patch) => {
        const item = cases.find((entry) => entry.id === id);
        if (!item) return "Case not found.";
        const index = patch.index;
        try {
          const updated = await patchOob(id, {
            ...(index !== undefined ? { oobStepIndex: index, oobStepDone: !item.oobDone[index] } : {}),
            ...(patch.note !== undefined ? { oobNote: patch.note } : {}),
          });
          replaceCase(updated);
          return null;
        } catch (err) {
          return messageOf(err, "Could not save the checklist.");
        }
      },
      approve: async (id) => {
        setPasskeyError(null);
        const fail = (message: string) => {
          setPasskeyError(message);
          return message;
        };
        const item = cases.find((entry) => entry.id === id);
        if (!item) return fail("Case not found.");
        if (role !== "logistics" && role !== "admin") return fail("Only logistics or admin can approve.");
        if (item.createdById === user.id) return fail("The person who opened a case cannot approve it.");
        if (item.approvals.some((approval) => approval.userId === user.id)) {
          return fail("You have already approved this request. A different person must approve it.");
        }
        if (!item.oobDone.every(Boolean) || item.oobNote.trim().length < 4) {
          return fail("Finish the call checklist and write who you spoke with.");
        }
        try {
          await approveWithPasskey(id);
        } catch (error) {
          return fail(messageOf(error, "Passkey was not completed."));
        }
        const updated = await fetchCase(id);
        if (!updated) {
          await refreshRemote();
          return null;
        }
        replaceCase(updated);
        if (updated.status === "fully_approved" && updated.token) {
          setReceiptToken(updated.token);
          setCaseId(null);
          setLogisticsTab("receipt");
        }
        return null;
      },
      revoke: async (id) => {
        try {
          await revokeCase(id);
        } catch (err) {
          return messageOf(err, "Could not revoke the case.");
        }
        setCases((current) => current.filter((entry) => entry.id !== id));
        setCaseId(null);
        return null;
      },
      passkeyError,
      pushStatus: async (loadId, status) => {
        if (role !== "driver") return "Only a driver can post status.";
        try {
          await postLoadStatus(loadId, status);
        } catch (err) {
          return messageOf(err, "Could not update load status.");
        }
        setLoads((current) => current.map((item) => (item.id === loadId ? { ...item, status } : item)));
        return null;
      },
      dismissNote: async (id) => {
        setNotes((current) => current.map((note) => (note.id === id ? { ...note, read: true } : note)));
        try {
          await markNotificationRead(id);
        } catch {
          await refreshRemote();
        }
      },
      refreshRemote,
      refreshDirectory,
      logisticsTab,
      setLogisticsTab,
      ready,
      submitError,
    };
  }, [
    caseId,
    cases,
    contacts,
    draft,
    loads,
    logisticsTab,
    notes,
    openCase,
    passkeyError,
    ready,
    receiptToken,
    refreshDirectory,
    refreshRemote,
    replaceCase,
    submitError,
    user,
  ]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDesk() {
  const value = useContext(Ctx);
  if (!value) throw new Error("Missing desk store");
  return value;
}
