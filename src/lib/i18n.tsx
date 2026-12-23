"use client";

import type { DocTypeName } from "@/lib/policy";
import type { FlagView } from "@/lib/flags";
import { isStepCode, type StepCode } from "@/lib/oob-steps";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "fr";

const STORAGE_KEY = "sc_lang";

export type Messages = {
  brand: string;
  place: string;
  sealedNote: string;
  flags: string;
  onFile: string;
  asked: string;
  oob: string;
  reviewed: string;
  approve: string;
  away: string;
  loaded: string;
  rolling: string;
  arrived: string;
  delayed: string;
  matches: string;
  notGov: string;
  jevNote: string;
  empty: string;
  dual: string;
  signIn: string;
  firstTime: string;
  firstTimeHint: string;
  firstTimeRequired: string;
  newOrgTab: string;
  newOrgRequired: string;
  orgReady: string;
  orgReadyBody: string;
  receiptTitle: string;
  receiptChange: string;
  receiptOnFile: string;
  receiptRequested: string;
  receiptApprovals: string;
  receiptSignature: string;
  receiptStamp: string;
  receiptCaption: string;
  signOut: string;
  createPasskey: string;
  supplier: string;
  logistics: string;
  warehouse: string;
  driver: string;
  coDriver: string;
  noCoDriver: string;
  swapDrivers: string;
  youAreDriving: string;
  coDriverDriving: string;
  driversSwapped: string;
  eventSwap: string;
  receiver: string;
  admin: string;
  directory: string;
  scenarios: string;
  sendToManager: string;
  reviewBytes: string;
  passkeyStopped: string;
  whoSpoke: string;
  back: string;
  open: string;
  details: string;
  carrier: string;
  setpoint: string;
  loads: string;
  incoming: string;
  pod: string;
  partnerCheck: string;
  dualControl: string;
  print: string;
  copy: string;
  copied: string;
  skipToContent: string;
  statusDraft: string;
  statusFlagged: string;
  statusOob: string;
  statusPending: string;
  statusSecond: string;
  statusApproved: string;
  statusRejected: string;
  statusRevoked: string;
  scheduled: string;
  alertCount: (n: number) => string;
  noAlerts: string;
  holdCall: string;
  notApproval: string;
  signInWithPasskey: string;
  username: string;
  usernamePlaceholder: string;
  team: string;
  addTeammate: string;
  addTeammateHint: string;
  teammateAdded: string;
  fullName: string;
  role: string;
  encryption: string;
  keysReady: string;
  noKeys: string;
  passkeys: string;
  noCredentials: string;
  revoke: string;
  revokeConfirm: string;
  synced: string;
  enrollmentCode: string;
  enrollmentCodeHint: string;
  codeIssued: string;
  issueCode: string;
  createOrg: string;
  newOrgHint: string;
  orgName: string;
  province: string;
  yourName: string;
  orgLabel: string;
  orgPlaceholder: string;
  accountHint: string;
  identityRequired: string;
  requests: string;
  who: string;
  type: string;
  status: string;
  hash: string;
  load: string;
  goods: string;
  dock: string;
  seal: string;
  eta: string;
  company: string;
  city: string;
  domain: string;
  numberOnFile: string;
  savedScenarios: string;
  scenarioName: string;
  saveScenario: string;
  deleteScenario: string;
  sealedNoteHint: string;
  loadsHint: string;
  incomingHint: string;
  yardTraffic: string;
  inventory: string;
  sku: string;
  quantity: string;
  location: string;
  dropoff: string;
  pickup: string;
  emptyInventory: string;
  podHint: string;
  podSaved: string;
  pickLoad: string;
  liveLocation: string;
  noLive: string;
  lastKnown: string;
  startTrip: string;
  stopTrip: string;
  noLoads: string;
  noLoadsHint: string;
  messages: string;
  messagesHint: string;
  noMessages: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  lockedMessage: string;
  noDevices: string;
  thisDevice: string;
  resetKeys: string;
  resetKeysConfirm: string;
  safetyNumber: string;
  keyChanged: string;
  documents: string;
  documentsHint: string;
  uploading: string;
  toastSent: string;
  toastDocSaved: string;
  docTypes: Record<DocTypeName, string>;
  docType: string;
  docNumber: string;
  docNumberHint: string;
  otherTypeLabel: string;
  otherTypeHint: string;
  amount: string;
  currency: string;
  download: string;
  records: string;
  recordsHint: string;
  allTypes: string;
  exportCsv: string;
  totals: string;
  orgRecord: string;
  noDocuments: string;
  uploadedBy: string;
  date: string;
  file: string;
  linkedTo: string;
  toastTrip: string;
  toastTripStopped: string;
  directoryHint: string;
  emptyManager: string;
  confirmBytes: string;
  signedSoFar: string;
  nobody: string;
  openPartnerPage: string;
  bytesLocked: string;
  bytesLockedBody: string;
  userVerification: string;
  yes: string;
  no: string;
  noPartnerPage: string;
  noPartnerPageBody: string;
  backToBoard: string;
  noRequestOpen: string;
  pickFromBoard: string;
  serverDown: string;
  serverDownBody: string;
  passkeyCreated: string;
  creatingPasskey: string;
  signingIn: string;
  counterpartySearch: string;
  noCounterparty: string;
  onFileCount: string;
  pickCounterparty: string;
  noteInOwnWords: string;
  sealPending: string;
  sealed: string;
  sealHint: string;
  phoneOnlyTitle: string;
  phoneOnlyBody: string;
  submitted: string;
  emptyDirectory: string;
  emptyDirectorySupplier: string;
  emptyDirectoryManager: string;
  addContact: string;
  addContactHint: string;
  contactName: string;
  bankOnFileOptional: string;
  institution: string;
  transit: string;
  account: string;
  contactAdded: string;
  checkingHash: string;
  hashVerified: string;
  hashMismatch: string;
  hashMismatchBody: string;
  canonicalPayload: string;
  approvalProgress: (done: number, needed: number) => string;
  ceremonyHint: string;
  jevTitle: string;
  waitingPasskey: string;
  approvalRecorded: string;
  secondSignerNeeded: string;
  revokeCase: string;
  revokeCaseConfirm: string;
  cancel: string;
  dismiss: string;
  statusSent: string;
  saveFailed: string;
  nextStep: string;
  reportDelay: string;
  delivered: string;
  deliveredBody: string;
  trailerPlate: string;
  sharingPosition: string;
  yourLoads: string;
  showAllLoads: string;
  correctStatus: string;
  tripHint: string;
  newRequest: string;
  newRequestHint: string;
  newLoad: string;
  newLoadHint: string;
  loadRef: string;
  origin: string;
  destination: string;
  plate: string;
  trailer: string;
  unassigned: string;
  createLoad: string;
  loadCreated: string;
  noDrivers: string;
  requestedChange: string;
  requestedChangeHint: string;
  editLoad: string;
  saveChanges: string;
  handoffNote: string;
  handoffNoteHint: string;
  history: string;
  noHistory: string;
  lockedMoving: string;
  loadUpdated: string;
  jobTitle: string;
  jobTitleHint: string;
  edit: string;
  editTeammate: string;
  teammateUpdated: string;
  eventHandoff: string;
  eventUpdated: string;
  fleet: string;
  dutyStatus: string;
  dutyOff: string;
  dutySleeper: string;
  dutyOn: string;
  dutyDriving: string;
  drivingClock: string;
  leftBeforeBreak: string;
  breakDue: string;
  breakOwed: string;
  breakOwedBody: string;
  breakLeft: string;
  overLimit: string;
  hosRule: string;
  dutyLog: string;
  dutyLogToday: string;
  dutyLogHint: string;
  chainIntact: string;
  chainBroken: string;
  addNote: string;
  notePlaceholder: string;
  noteAdded: string;
  correcting: string;
  noDutyEntries: string;
  sourceGps: string;
  sourceStatus: string;
  sourceManager: string;
  dutyChanged: string;
  today: string;
  lastWeek: string;
  dropAtFacility: string;
  facilityName: string;
  facilityHint: string;
  sealOnTrailer: string;
  sealBroken: string;
  recordDrop: string;
  handoffRecorded: string;
  sealException: string;
  custodyChain: string;
  noCustody: string;
  handOff: string;
  toDriver: string;
  toFacility: string;
  atFacility: string;
  atFacilities: string;
  journey: string;
  changePhoto: string;
  addPhoto: string;
  photoUpdated: string;
  noActiveLoads: string;
  eventCustody: string;
  sealOk: string;
  sealBad: string;
  trailHint: string;
  referenceCode: string;
  referenceHint: string;
  technicalDetails: string;
  fullFingerprint: string;
  currentValue: string;
  newValue: string;
  unchanged: string;
  youApproved: string;
  youApprovedBody: string;
  callRecordLocked: string;
  calledBy: string;
  mailReminder: string;
  notDelivered: string;
  verifyPeople: string;
  verifyPeopleHint: string;
  flagText: Record<string, string>;
  jevText: Record<string, string>;
  updated: string;
  locationDenied: string;
  locationUnsupported: string;
  locationUnavailable: string;
  agoJustNow: string;
  agoSeconds: string;
  agoMinutes: string;
  agoHours: string;
  agoDays: string;
  openInMaps: string;
  noPosition: string;
  showOnMap: string;
  noTemplates: string;
  notUsed: string;
  received: string;
  approvalsColumn: string;
  approvalsOf: string;
  yourRequests: string;
  yourRequestsHint: string;
  noRequestsYet: string;
  loggedRequest: string;
  loggedRequestHint: string;
  late: string;
  atWarehouse: string;
  lotStored: string;
  lotStaged: string;
  lotOnHold: string;
  receiptAuthentic: string;
  stepText: Record<StepCode, string>;
  publicReceipt: {
    pageTitle: string;
    approved: Record<string, string>;
    codeCheck: string;
    authentic: string;
    checking: string;
    notConfirmed: string;
    badSignature: string;
    mismatch: string;
    checkUnavailable: string;
    summary: string;
    confirmedByPhone: string;
    approvers: string;
    twoPerson: string;
    userVerified: string;
    issued: string;
    receiptId: string;
    unavailable: string;
    loadFailed: string;
    loading: string;
    notFoundPageTitle: string;
    notFound: string;
    notFoundBody: string;
    figureLink: string;
    figureToken: string;
    figureIssued: string;
    figureNoMatch: string;
    fields: Record<string, string>;
  };
};

const en: Messages = {
  brand: "SupplyChek",
  place: "Verified operations for food and cold-chain logistics",
  sealedNote: "Log a change request",
  flags: "Warning signs",
  onFile: "On file",
  asked: "Asked for",
  oob: "Call the number on file",
  reviewed: "I have reviewed this request",
  approve: "Approve with passkey",
  away: "15 minutes away",
  loaded: "Loaded",
  rolling: "In transit",
  arrived: "Arrived",
  delayed: "Delayed",
  matches: "Supporting documents attached",
  notGov: "SupplyChek is a private service, not a government agency.",
  jevNote: "Suggested automatically from the request text.",
  empty: "Nothing here yet.",
  dual: "High-risk changes need two different approvers. Each approves with their own passkey.",
  signIn: "Sign in",
  firstTime: "First time here",
  firstTimeHint: "Use the enrollment code from your admin to create a passkey on this device.",
  firstTimeRequired: "Enter your username, organization and enrollment code.",
  newOrgTab: "New organization",
  newOrgRequired: "Enter the organization name, your name and a username.",
  orgReady: "Your organization is ready",
  orgReadyBody: "Save this enrollment code. It is shown once. Then create your passkey below.",
  receiptTitle: "Verification receipt",
  receiptChange: "Bank change for Maple Malt",
  receiptOnFile: "Account on file",
  receiptRequested: "Requested",
  receiptApprovals: "Approvals",
  receiptSignature: "Receipt",
  receiptStamp: "Verified",
  receiptCaption: "Every bank, dock and carrier change is checked against the number on file, then signed by two people before anyone acts on it.",
  signOut: "Sign out",
  createPasskey: "Create passkey",
  supplier: "Supplier",
  logistics: "Logistics",
  warehouse: "Warehouse",
  driver: "Driver",
  coDriver: "Co-driver",
  noCoDriver: "No co-driver",
  swapDrivers: "Swap drivers",
  youAreDriving: "You are at the wheel",
  coDriverDriving: "Your co-driver is at the wheel",
  driversSwapped: "Drivers swapped. Resting driver moved to sleeper berth.",
  eventSwap: "Driver swap",
  receiver: "Receiver",
  admin: "Admin",
  directory: "Directory",
  scenarios: "Templates",
  sendToManager: "Send to the logistics desk",
  reviewBytes: "Review the request",
  passkeyStopped: "The passkey request was cancelled or did not complete.",
  whoSpoke: "Who you spoke with, and when",
  back: "Back",
  open: "Open",
  details: "Details",
  carrier: "Carrier",
  setpoint: "Setpoint",
  loads: "Loads",
  incoming: "Incoming",
  pod: "Proof of delivery",
  partnerCheck: "Partner check",
  dualControl: "Two approvers",
  print: "Print",
  copy: "Copy",
  copied: "Copied",
  skipToContent: "Skip to content",
  statusDraft: "Draft",
  statusFlagged: "Needs a call",
  statusOob: "Call in progress",
  statusPending: "Ready to approve",
  statusSecond: "Needs second approval",
  statusApproved: "Approved",
  statusRejected: "Rejected",
  statusRevoked: "Revoked",
  scheduled: "Scheduled",
  alertCount: (n) => `${n} ${n === 1 ? "alert" : "alerts"}`,
  noAlerts: "No alerts yet.",
  holdCall: "Complete each step and name who you spoke with to continue.",
  notApproval: "Proof of delivery only.",
  signInWithPasskey: "Sign in with passkey",
  username: "Username",
  usernamePlaceholder: "First name, lower case",
  team: "Team",
  addTeammate: "Add teammate",
  addTeammateHint: "They sign in with this username and your organization, then create their passkey.",
  teammateAdded: "Teammate added:",
  fullName: "Name",
  role: "Role",
  encryption: "Secure messaging",
  keysReady: "ready",
  noKeys: "not set up",
  passkeys: "Passkeys",
  noCredentials: "No passkeys on file. They enroll from the sign-in screen.",
  revoke: "Revoke",
  revokeConfirm: "Remove this passkey? They re-enroll from the sign-in screen.",
  synced: "synced",
  enrollmentCode: "Enrollment code",
  enrollmentCodeHint: "From your admin, for first-time setup",
  codeIssued: "Share this code with the user now. It will not be shown again:",
  issueCode: "Issue code",
  createOrg: "Create organization",
  newOrgHint: "Start a new organization. You become its admin.",
  orgName: "Organization name",
  province: "Province",
  yourName: "Your name",
  orgLabel: "Organization",
  orgPlaceholder: "Organization name or ID",
  accountHint: "Enter your username and organization.",
  identityRequired: "Enter your username and organization first.",
  requests: "Requests",
  who: "Partner",
  type: "Type",
  status: "Status",
  hash: "Reference",
  load: "Load",
  goods: "Goods",
  dock: "Dock",
  seal: "Seal",
  eta: "ETA",
  company: "Company",
  city: "City",
  domain: "Domain",
  numberOnFile: "Number on file",
  savedScenarios: "Shared with your team. Pick one to fill the form.",
  scenarioName: "Template name",
  saveScenario: "Save as template",
  deleteScenario: "Delete template",
  sealedNoteHint: "Describe the change in your own words. Don't paste the email. Once sent, the request is locked; any change restarts approval.",
  loadsHint: "Docks and seals shown here only change through an approved change request.",
  incomingHint: "Loads on their way to you. A dock only changes after a change request is fully approved.",
  yardTraffic: "Yard traffic",
  inventory: "Inventory on hand",
  sku: "SKU",
  quantity: "Qty",
  location: "Location",
  dropoff: "Dropoff",
  pickup: "Pickup",
  emptyInventory: "No inventory lots on file yet.",
  podHint: "Photos are sealed when uploaded, so any later change would show.",
  podSaved: "Photo saved.",
  pickLoad: "Pick a load",
  liveLocation: "Live location",
  noLive: "No driver is sharing their location right now.",
  lastKnown: "Last known",
  startTrip: "Share my location",
  stopTrip: "Stop sharing",
  noLoads: "No loads assigned",
  noLoadsHint: "Dispatch assigns loads to your username. Nothing is assigned yet.",
  messages: "Messages",
  messagesHint: "Private to the people on this case. Messages are encrypted on your device, so SupplyChek can't read them.",
  noMessages: "No messages yet.",
  messagePlaceholder: "Write to the people on this case…",
  send: "Send",
  sending: "Sending…",
  lockedMessage: "This message can't be opened on this device. It was sent before you set up this device, or to a device you used before.",
  noDevices: "Nobody else on this case can receive messages yet. They need to open the case once.",
  thisDevice: "This device",
  resetKeys: "Set up messaging again on this device",
  resetKeysConfirm: "Set up secure messaging again on this device? Messages sent before now won't open here.",
  safetyNumber: "Safety number",
  keyChanged: "safety number changed",
  documents: "Documents",
  documentsHint: "Each file is sealed when uploaded. If anyone changes it later, the download is blocked.",
  uploading: "Uploading…",
  toastSent: "Message sent.",
  toastDocSaved: "Document saved.",
  docTypes: {
    bill_of_lading: "Bill of lading",
    proof_of_delivery: "Proof of delivery",
    invoice: "Invoice",
    receipt: "Receipt",
    rate_confirmation: "Rate confirmation",
    packing_list: "Packing list",
    customs: "Customs",
    insurance: "Insurance",
    other: "Other",
  },
  docType: "Document type",
  docNumber: "Number",
  docNumberHint: "BOL, invoice or receipt number",
  otherTypeLabel: "What is this document?",
  otherTypeHint: "e.g. Fuel receipt, scale ticket, inspection report",
  amount: "Amount",
  currency: "Currency",
  download: "Download",
  records: "Records",
  recordsHint: "Every bill of lading, invoice and receipt in one place. Each file is checked for changes before it downloads.",
  allTypes: "All types",
  exportCsv: "Export CSV",
  totals: "Totals",
  orgRecord: "Organization record",
  noDocuments: "No documents yet.",
  uploadedBy: "Uploaded by",
  date: "Date",
  file: "File",
  linkedTo: "Linked to",
  toastTrip: "Sharing your location for this load.",
  toastTripStopped: "Stopped sharing position.",
  directoryHint: "Numbers already on file. Do not use a number that arrives inside a request.",
  emptyManager: "New change requests from the supplier desk show up here.",
  confirmBytes: "Confirm this request",
  signedSoFar: "Approved so far",
  nobody: "No one yet",
  openPartnerPage: "Open partner page",
  bytesLocked: "Approved",
  bytesLockedBody: "Each approver confirmed with their fingerprint, face, or device PIN. The partner page shows who approved and when.",
  userVerification: "Confirmed with fingerprint, face, or PIN",
  yes: "Yes",
  no: "No",
  noPartnerPage: "No partner page yet",
  noPartnerPageBody: "The partner page appears once everyone required has approved.",
  backToBoard: "Back to board",
  noRequestOpen: "No request open",
  pickFromBoard: "Pick one from the logistics desk.",
  serverDown: "Server not reachable",
  serverDownBody: "The service is temporarily unavailable. Try again in a moment.",
  passkeyCreated: "Passkey created for this account.",
  creatingPasskey: "Creating passkey…",
  signingIn: "Signing in…",
  counterpartySearch: "Search partners by name, email domain, or city…",
  noCounterparty: "No partner matches.",
  onFileCount: "on file",
  pickCounterparty: "Pick a partner",
  noteInOwnWords: "What did they ask for, and how did they contact you?",
  sealPending: "not sent yet",
  sealed: "sent and locked",
  sealHint: "Once sent, the request is locked. Logistics checks it before anyone approves.",
  phoneOnlyTitle: "Confirm by phone",
  phoneOnlyBody: "This request never goes out by email. Confirm by calling the number on file:",
  submitted: "Sent to logistics",
  emptyDirectory: "No counterparties on file yet",
  emptyDirectorySupplier: "Ask logistics staff to add counterparties in the Directory tab.",
  emptyDirectoryManager: "Add the companies you deal with, using the phone number you already trust.",
  addContact: "Add partner",
  addContactHint: "Use details you already hold, never ones from an incoming message.",
  contactName: "Contact name",
  bankOnFileOptional: "Bank on file (optional)",
  institution: "Institution",
  transit: "Transit",
  account: "Account",
  contactAdded: "Partner added",
  checkingHash: "Checking…",
  hashVerified: "Unchanged since sent",
  hashMismatch: "Changed after it was sent",
  hashMismatchBody: "This request was changed after it was sent. Don't approve it. Ask the sender to submit it again.",
  canonicalPayload: "What's changing",
  approvalProgress: (done, needed) => `${done} of ${needed} ${needed === 1 ? "approval" : "approvals"}`,
  ceremonyHint: "Your passkey approves exactly what is shown here. If anything changes afterwards, this approval no longer counts.",
  jevTitle: "Suggested categories",
  waitingPasskey: "Waiting for passkey…",
  approvalRecorded: "Approval recorded",
  secondSignerNeeded: "A different logistics approver must sign next.",
  revokeCase: "Revoke case",
  revokeCaseConfirm: "Revoke this case? Its partner receipt stops working.",
  cancel: "Cancel",
  dismiss: "Dismiss",
  statusSent: "Status sent",
  saveFailed: "Could not save",
  nextStep: "Next step",
  reportDelay: "Report a delay",
  delivered: "Delivered",
  deliveredBody: "Hand the paperwork to receiving. Nothing else is needed from you for this load.",
  trailerPlate: "Trailer and plate",
  sharingPosition: "Sharing",
  yourLoads: "Your loads",
  showAllLoads: "Show all",
  correctStatus: "Correct the status",
  tripHint: "Uses this phone's GPS. Keep this page open while you drive so logistics and the receiver can see where the load is.",
  newRequest: "New request",
  newRequestHint: "Log a request a partner made, in your own words. A different logistics approver must approve it.",
  newLoad: "New load",
  newLoadHint: "The assigned driver sees it on their next refresh and gets an alert.",
  loadRef: "Load reference",
  origin: "Origin",
  destination: "Destination",
  plate: "Plate",
  trailer: "Trailer",
  unassigned: "Unassigned",
  createLoad: "Create load",
  loadCreated: "Load created",
  noDrivers: "No drivers on the team yet. Add one in the Team tab.",
  requestedChange: "Requested change",
  requestedChangeHint: "Type what the partner asked for. Approvers see it side by side with what is on file.",
  editLoad: "Edit or hand off",
  saveChanges: "Save changes",
  handoffNote: "Handoff location (optional)",
  handoffNoteHint: "e.g. truck stop, Napanee ON",
  history: "History",
  noHistory: "No changes yet.",
  lockedMoving: "Dock, destination, and seal are locked while the load is moving. Open a request to change them.",
  loadUpdated: "Load updated",
  jobTitle: "Job title",
  jobTitleHint: "Pick a suggestion or type your own.",
  edit: "Edit",
  editTeammate: "Edit teammate",
  teammateUpdated: "Teammate updated",
  eventHandoff: "Handoff",
  eventUpdated: "Edited",
  fleet: "Fleet",
  dutyStatus: "Duty status",
  dutyOff: "Off duty",
  dutySleeper: "Sleeper berth",
  dutyOn: "On duty, not driving",
  dutyDriving: "Driving",
  drivingClock: "Driving since last break",
  leftBeforeBreak: "Left before a break",
  breakDue: "Break due soon",
  breakOwed: "Break required",
  breakOwedBody: "8 hours of driving reached. Stop for 30 minutes in a row before driving again.",
  breakLeft: "Break time left",
  overLimit: "Over the limit by",
  hosRule: "Rule: a 30-minute break after 8 hours of driving.",
  dutyLog: "Duty log",
  dutyLogToday: "Today's duty log",
  dutyLogHint: "Each entry is timed automatically and can't be edited or back-dated. To fix a mistake, add a note; the original entry stays.",
  chainIntact: "Log verified, no entry altered",
  chainBroken: "Log altered at entry",
  addNote: "Add note",
  notePlaceholder: "What happened, e.g. forgot to switch to on duty at 14:10",
  noteAdded: "Note added",
  correcting: "Note on entry",
  noDutyEntries: "No entries in this period.",
  sourceGps: "detected by GPS",
  sourceStatus: "from a trip step",
  sourceManager: "logistics note",
  dutyChanged: "Duty status updated",
  today: "Today",
  lastWeek: "Last 7 days",
  dropAtFacility: "Drop at a warehouse or yard",
  facilityName: "Warehouse or yard",
  facilityHint: "e.g. Hamilton Flour Exchange, Door 9",
  sealOnTrailer: "Seal number on the trailer",
  sealBroken: "Seal is broken or missing",
  recordDrop: "Record drop",
  handoffRecorded: "Handoff recorded",
  sealException: "Seal exception recorded. Logistics staff were alerted.",
  custodyChain: "Chain of custody",
  noCustody: "No handoffs yet.",
  handOff: "Hand off",
  toDriver: "To a driver",
  toFacility: "To a warehouse or yard",
  atFacility: "At",
  atFacilities: "Loads at warehouses and yards",
  journey: "Journey",
  changePhoto: "Change photo",
  addPhoto: "Add photo",
  photoUpdated: "Photo updated",
  noActiveLoads: "No active loads",
  eventCustody: "Custody",
  sealOk: "Seal checked",
  sealBad: "Seal exception",
  trailHint: "Solid line: where the truck actually went. Dashed: the planned route.",
  referenceCode: "Reference code",
  referenceHint: "Read this code to the other approver or the partner to confirm you're looking at the same request.",
  technicalDetails: "Technical details",
  fullFingerprint: "Full fingerprint of the request (SHA-256)",
  currentValue: "On file now",
  newValue: "Requested",
  unchanged: "unchanged",
  youApproved: "You approved this request",
  youApprovedBody: "A different approver needs to approve it next. You'll get an alert when it's done.",
  callRecordLocked: "The call record is locked because this request has an approval.",
  calledBy: "Call record",
  mailReminder: "A genuine-looking email doesn't prove a request is real. Confirm by calling the number on file.",
  notDelivered: "Can't read new messages yet (hasn't opened this case)",
  verifyPeople: "Verify who you're talking to",
  verifyPeopleHint: "Compare these numbers with each person, in person or by phone. If they match, nobody is intercepting your messages.",
  flagText: {
    "FREE_EMAIL_DOMAIN": "Sent from a free email account ({email})",
    "LOOKALIKE_DOMAIN": "Look-alike email address: {domain} imitates {onFile}",
    "DOMAIN_NOT_ON_FILE": "Sent from {domain}, not their address on file ({onFile})",
    "DOMAIN_NOT_ON_FILE_SHORT": "Not sent from their address on file ({onFile})",
    "HOMOGLYPH": "Uses look-alike letters from another alphabet",
    "URGENCY_OR_SECRECY": "Pressures you to act fast or not to call",
    "PAYMENT_DETAIL_CHANGE": "Asks to change where payments go",
    "ON_FILE_MISMATCH": "{field} differs from what's on file",
    "CREDENTIAL_ASK": "Asks for a login, code, or access link",
    "OT_REMOTE_ACCESS": "Asks for remote access to plant or warehouse systems",
    "NEW_CARRIER": "Introduces a carrier you may not have used",
    "DESTINATION_OR_DOCK_CHANGE": "Changes a dock, yard, or delivery address",
    "DOCUMENT_OR_SEAL_CHANGE": "Changes a seal number, bill of lading, or proof of delivery",
    "MAIL_AUTH_NOT_CHECKED": "A genuine-looking email doesn't prove a request is real. Confirm by calling the number on file.",
  },
  jevText: {
    "payment-redirection": "Payment redirection",
    "urgency": "Pressure to act fast",
    "carrier-introduction": "New carrier",
    "route-change": "Route change",
    "access-request": "Access request",
  },
  updated: "Updated",
  locationDenied: "Location is blocked. Allow location for this site in your phone's browser settings, then try again.",
  locationUnsupported: "This browser can't share location. Open SupplyChek in Chrome or Safari on your phone.",
  locationUnavailable: "Can't get a GPS fix right now. Sharing resumes when your phone finds a signal.",
  agoJustNow: "just now",
  agoSeconds: "{n}s ago",
  agoMinutes: "{n} min ago",
  agoHours: "{n} h ago",
  agoDays: "{n} d ago",
  openInMaps: "Open in Maps",
  noPosition: "No location shared yet",
  showOnMap: "Show on map",
  noTemplates: "No templates yet. Fill in a request below, name it, and save it to reuse later.",
  notUsed: "not used in this role",
  received: "Received",
  approvalsColumn: "Approvals",
  approvalsOf: "{done} of {needed}",
  yourRequests: "Your requests",
  yourRequestsHint: "Everything you've sent to logistics, and where each one stands.",
  noRequestsYet: "You haven't sent any requests yet.",
  loggedRequest: "The request as logged",
  loggedRequestHint: "What the partner asked for, in the words of the person who logged it.",
  late: "Late",
  atWarehouse: "At a warehouse",
  lotStored: "Stored",
  lotStaged: "Staged for pickup",
  lotOnHold: "On hold",
  receiptAuthentic: "Authentic",
  stepText: {
    "bank_change.stop": "Stop. Do not change anything in your payment system.",
    "bank_change.find_number": "Find the supplier or customer phone number in your own directory or last paid invoice, not in this message.",
    "bank_change.call": "Call that number and ask for accounts payable or the manager who handles banking.",
    "bank_change.read_back": "Read back only the digits you already have on file and ask whether any change was requested.",
    "bank_change.secure_update": "If they confirm a change, have them send updated details through your normal secure channel and require a second manager sign-off before saving.",
    "destination_change.hold_driver": "Do not tell the driver to divert yet.",
    "destination_change.call": "Call the shipper or receiver using the number in your TMS or partner list, not in the email.",
    "destination_change.confirm_dock": "Confirm dock, yard gate, and appointment with whoever runs receiving.",
    "destination_change.update_load": "If the change is real, update the load in your system and notify the driver by your normal dispatch line.",
    "destination_change.second_review": "Have a second person review high-value or temperature-controlled loads before release.",
    "credential_request.no_links": "Do not click links or open attachments from this message.",
    "credential_request.call": "Call your IT help desk or the partner manager using the number already on file.",
    "credential_request.ask_sent": "Ask whether they sent any access request today.",
    "credential_request.normal_process": "If access is needed, create it through your normal identity process with a second approver when policy requires.",
    "credential_request.log": "Log what you verified and who approved it.",
    "new_carrier.hold_load": "Do not assign the load until the carrier is verified.",
    "new_carrier.call": "Call your regular broker or the customer contact on file.",
    "new_carrier.check_records": "Check insurance, authority, and past loads in your own records.",
    "new_carrier.onboard": "If you must use a new carrier, complete your onboarding checklist and get dual approval.",
    "new_carrier.tell_driver": "Tell the driver only after dispatch confirms in your system.",
    "ot_remote.no_install": "Do not install software or open firewall rules from this message.",
    "ot_remote.call": "Call the vendor or internal maintenance lead using the number on your asset list or last work order.",
    "ot_remote.match_ticket": "Ask for a ticket or change number and match it to your system.",
    "ot_remote.schedule": "If access is approved, schedule it with maintenance present and log the session.",
    "ot_remote.review_logs": "Review logs after the session ends.",
    "first_order_credit.pause": "Pause shipment until credit is approved through your normal process.",
    "first_order_credit.call_references": "Call trade references using numbers you look up, not numbers in the application.",
    "first_order_credit.confirm_business": "Confirm the business with your sales manager using contacts already on file.",
    "first_order_credit.prepay": "Start with prepay or COD if policy allows until credit is established.",
    "first_order_credit.document": "Document who approved any exception.",
    "truck_status_update.check_tracker": "Check your TMS or tracker first.",
    "truck_status_update.call": "Call the driver or carrier dispatch on the number already on file.",
    "truck_status_update.confirm_load": "Confirm location, seal, and temperature if the load is refrigerated.",
    "truck_status_update.update_board": "Update your board only after verbal confirmation on your known line.",
    "truck_status_update.keep_email": "Keep the email as a record but do not treat it as authorization.",
    "schedule_only.compare": "Compare the request to your existing appointment in the system.",
    "schedule_only.call": "Call receiving or the carrier on the number already on file.",
    "schedule_only.confirm_slot": "Confirm date, time, dock door, and PO reference.",
    "schedule_only.update_slot": "Update the slot in your scheduling tool after verbal OK.",
    "schedule_only.notify_driver": "Notify the driver through your normal channel.",
    "bol_pod_alter.hold_documents": "Do not accept altered documents until verified.",
    "bol_pod_alter.call": "Call the shipper and receiver using numbers on the original BOL or your directory.",
    "bol_pod_alter.compare": "Compare seal, piece count, and temperature readings with driver notes.",
    "bol_pod_alter.reissue": "If a correction is legitimate, have the partner reissue through your document portal or fax on file.",
    "bol_pod_alter.attach": "Scan and attach the verified version to the load file.",
    "seed.bank_call": "Call the number already on file. Do not use a number written in the message.",
    "seed.bank_read_back": "Read back the institution, transit, and account. Ask them to confirm the old account ending.",
    "seed.bank_who": "Write the name of the person you spoke with.",
    "seed.dock_call": "Call the planner on file, not the number in the message.",
    "seed.dock_confirm": "Confirm the dock door and the seal that should still be on the trailer.",
    "seed.dock_who": "Write who confirmed the stop.",
    "seed.access_call": "Call the person on file and ask if they sent an access request.",
    "seed.access_no_link": "Do not open the link in the message.",
    "seed.access_who": "Write who you spoke with.",
    "seed.carrier_call": "Call the shipper on file and ask which carrier is booked.",
    "seed.carrier_check": "Check the carrier name against the directory.",
    "seed.carrier_who": "Write who confirmed the truck.",
    "seed.ot_call": "Call the plant lead on file before anyone shares a remote session.",
    "seed.ot_window": "Confirm the work window and which machine.",
    "seed.credit_call": "Call the sales contact on file before extending credit.",
    "seed.status_match": "Match the load number to the board before you act on a status note.",
    "seed.schedule_check": "Check the appointment against the dock calendar.",
    "seed.bol_call": "Call the receiver on file before accepting a changed seal or bill.",
    "seed.call_on_file": "Call the number already on file.",
  },
  publicReceipt: {
    pageTitle: "SupplyChek verification receipt",
    approved: {
      bank_change: "Bank change approved",
      destination_change: "Destination change approved",
      credential_request: "Access request approved",
      new_carrier: "New carrier approved",
      ot_remote: "Plant remote access approved",
      first_order_credit: "First-order credit approved",
      truck_status_update: "Truck status approved",
      schedule_only: "Schedule change approved",
      bol_pod_alter: "Bill or seal change approved",
    },
    codeCheck: "Reference {code}. Ask your contact to read their reference aloud. If they match, you're both looking at this approval.",
    authentic: "Authentic receipt",
    checking: "Checking authenticity…",
    notConfirmed: "This receipt could not be confirmed as authentic",
    badSignature: "The signature on this receipt is not valid. Do not rely on it.",
    mismatch: "The signed details do not match this receipt. Do not rely on it.",
    checkUnavailable: "The signature could not be checked right now. Reload the page to try again.",
    summary: "Summary (sensitive numbers partly hidden)",
    confirmedByPhone: "Confirmed by phone",
    approvers: "Approvers",
    twoPerson: "Two-person approval",
    userVerified: "Each approver confirmed with fingerprint, face, or PIN",
    issued: "Issued {date}",
    receiptId: "Receipt ID",
    unavailable: "Receipt unavailable",
    loadFailed: "Could not load receipt.",
    loading: "Loading receipt…",
    notFoundPageTitle: "SupplyChek: receipt not found",
    notFound: "Receipt not found",
    notFoundBody: "This verification link is invalid, revoked, or has expired. Ask the sender for a current receipt link.",
    figureLink: "Verification link",
    figureToken: "Token",
    figureIssued: "Issued receipts",
    figureNoMatch: "0 matches",
    fields: {
      institution: "Institution number",
      transit: "Transit number",
      account: "Account number",
      seal: "Seal number",
      access: "Access",
    },
  },
};

// `fr-review` marks French that a fluent speaker has not checked yet. Delete the mark once they have.
const fr: Messages = {
  brand: "SupplyChek",
  place: "Opérations vérifiées pour la logistique alimentaire et la chaîne du froid",
  sealedNote: "Consigner une demande de changement",
  flags: "Signaux d’alerte",
  onFile: "Au dossier", // fr-review
  asked: "Demandé",
  oob: "Appelez le numéro au dossier",
  reviewed: "J’ai examiné cette demande",
  approve: "Approuver avec une clé d’accès",
  away: "Dans 15 minutes",
  loaded: "Chargé",
  rolling: "En transit",
  arrived: "Arrivé",
  delayed: "En retard",
  matches: "Pièces justificatives jointes", // fr-review
  notGov: "SupplyChek est un service privé, pas un organisme gouvernemental.", // fr-review
  jevNote: "Suggérées automatiquement d’après la demande.",
  empty: "Rien ici pour le moment.",
  dual: "Les changements à risque exigent deux approbateurs différents, chacun avec sa propre clé d’accès.",
  signIn: "Connexion",
  firstTime: "Première connexion",
  firstTimeHint: "Utilisez le code d’inscription de votre admin pour créer une clé d’accès sur cet appareil.",
  firstTimeRequired: "Entrez votre nom d’utilisateur, votre organisation et votre code d’inscription.",
  newOrgTab: "Nouvelle organisation",
  newOrgRequired: "Entrez le nom de l’organisation, votre nom et un nom d’utilisateur.",
  orgReady: "Votre organisation est prête",
  orgReadyBody: "Conservez ce code d’inscription. Il n’est affiché qu’une fois. Créez ensuite votre clé d’accès ci-dessous.",
  receiptTitle: "Reçu de vérification", // fr-review
  receiptChange: "Changement bancaire pour Maple Malt",
  receiptOnFile: "Compte au dossier",
  receiptRequested: "Demandé",
  receiptApprovals: "Approbations",
  receiptSignature: "Reçu",
  receiptStamp: "Vérifié",
  receiptCaption: "Chaque changement bancaire, de quai ou de transporteur est vérifié auprès du numéro au dossier, puis signé par deux personnes avant toute action.",
  signOut: "Déconnexion",
  createPasskey: "Créer une clé d’accès",
  supplier: "Fournisseur", // fr-review
  logistics: "Logistique", // fr-review
  warehouse: "Entrepôt", // fr-review
  driver: "Chauffeur", // fr-review
  coDriver: "Co-conducteur",
  noCoDriver: "Aucun co-conducteur",
  swapDrivers: "Échanger les conducteurs",
  youAreDriving: "Vous êtes au volant",
  coDriverDriving: "Votre co-conducteur est au volant",
  driversSwapped: "Conducteurs échangés. Le conducteur au repos passe en couchette.",
  eventSwap: "Échange de conducteurs",
  receiver: "Réception", // fr-review
  admin: "Administration", // fr-review
  directory: "Répertoire",
  scenarios: "Modèles",
  sendToManager: "Envoyer au bureau de la logistique",
  reviewBytes: "Examiner la demande",
  passkeyStopped: "La demande de clé d’accès a été annulée ou n’a pas abouti.",
  whoSpoke: "Avec qui vous avez parlé, et quand",
  back: "Retour",
  open: "Ouvrir",
  details: "Détails",
  carrier: "Transporteur", // fr-review
  setpoint: "Consigne",
  loads: "Chargements",
  incoming: "En arrivée",
  pod: "Preuve de livraison",
  partnerCheck: "Vérification partenaire",
  dualControl: "Deux approbateurs",
  print: "Imprimer", // fr-review
  copy: "Copier",
  copied: "Copié",
  skipToContent: "Aller au contenu",
  statusDraft: "Brouillon",
  statusFlagged: "Appel requis",
  statusOob: "Appel en cours",
  statusPending: "Prête à approuver",
  statusSecond: "Deuxième approbation requise",
  statusApproved: "Approuvé",
  statusRejected: "Refusé",
  statusRevoked: "Révoqué",
  scheduled: "Planifié",
  // French counts zero as singular.
  alertCount: (n) => `${n} ${n < 2 ? "alerte" : "alertes"}`,
  noAlerts: "Aucune alerte pour l’instant.",
  holdCall: "Terminez chaque étape et indiquez à qui vous avez parlé pour continuer.",
  notApproval: "Preuve de livraison uniquement.",
  signInWithPasskey: "Connexion avec clé d’accès",
  username: "Nom d’utilisateur",
  usernamePlaceholder: "Prénom, en minuscules",
  team: "Équipe",
  addTeammate: "Ajouter un collègue",
  addTeammateHint: "Cette personne se connecte avec ce nom d’utilisateur et votre organisation, puis crée sa clé d’accès.",
  teammateAdded: "Collègue ajouté :",
  fullName: "Nom",
  role: "Rôle",
  encryption: "Messagerie sécurisée",
  keysReady: "activée",
  noKeys: "non activée",
  passkeys: "Clés d’accès",
  noCredentials: "Aucune clé au dossier. Inscription depuis l’écran de connexion.",
  revoke: "Révoquer",
  revokeConfirm: "Retirer cette clé ? Réinscription depuis l’écran de connexion.",
  synced: "synchronisée",
  enrollmentCode: "Code d’inscription",
  enrollmentCodeHint: "Fourni par votre admin, pour la première configuration",
  codeIssued: "Transmettez ce code à l’utilisateur maintenant. Il ne sera plus affiché :",
  issueCode: "Émettre un code",
  createOrg: "Créer une organisation",
  newOrgHint: "Démarrez une nouvelle organisation. Vous en devenez l’admin.",
  orgName: "Nom de l’organisation",
  province: "Province",
  yourName: "Votre nom",
  orgLabel: "Organisation", // fr-review
  orgPlaceholder: "Nom ou identifiant de l’organisation",
  accountHint: "Saisissez votre nom d’utilisateur et votre organisation.",
  identityRequired: "Saisissez d’abord votre nom d’utilisateur et votre organisation.",
  requests: "Demandes",
  who: "Partenaire", // fr-review
  type: "Type",
  status: "État",
  hash: "Référence",
  load: "Chargement",
  goods: "Marchandise",
  dock: "Quai", // fr-review
  seal: "Scellé",
  eta: "Heure prévue",
  company: "Entreprise",
  city: "Ville",
  domain: "Domaine",
  numberOnFile: "Numéro au dossier",
  savedScenarios: "Partagés avec votre équipe. Choisissez-en un pour remplir le formulaire.",
  scenarioName: "Nom du modèle",
  saveScenario: "Enregistrer comme modèle",
  deleteScenario: "Supprimer le modèle",
  sealedNoteHint: "Décrivez le changement dans vos mots. Ne collez pas le courriel. Une fois envoyée, la demande est verrouillée; toute modification relance l’approbation.",
  loadsHint: "Les quais et scellés affichés ici ne changent que par une demande de changement approuvée.",
  incomingHint: "Les chargements en route vers vous. Un quai ne change qu’après l’approbation complète d’une demande de changement.",
  yardTraffic: "Circulation à la cour",
  inventory: "Inventaire sur place",
  sku: "UGS",
  quantity: "Qté",
  location: "Emplacement",
  dropoff: "Livraison",
  pickup: "Ramassage",
  emptyInventory: "Aucun lot d’inventaire au dossier pour l’instant.",
  podHint: "Les photos sont scellées au téléversement; toute modification ultérieure serait visible.",
  podSaved: "Photo enregistrée.",
  pickLoad: "Choisir un chargement",
  liveLocation: "Position en direct",
  noLive: "Aucun chauffeur ne partage sa position en ce moment.",
  lastKnown: "Dernière position",
  startTrip: "Partager ma position",
  stopTrip: "Arrêter le partage",
  noLoads: "Aucun chargement assigné",
  noLoadsHint: "La répartition assigne les chargements à votre nom d’utilisateur. Rien n’est assigné pour l’instant.",
  messages: "Messages",
  messagesHint: "Réservé aux personnes de ce dossier. Les messages sont chiffrés sur votre appareil; SupplyChek ne peut pas les lire.",
  noMessages: "Aucun message pour l’instant.",
  messagePlaceholder: "Écrivez aux personnes de ce dossier…",
  send: "Envoyer",
  sending: "Envoi…",
  lockedMessage: "Ce message ne peut pas être ouvert sur cet appareil. Il a été envoyé avant la configuration de cet appareil, ou vers un appareil utilisé auparavant.",
  noDevices: "Personne d’autre dans ce dossier ne peut encore recevoir de messages. Chaque personne doit ouvrir le dossier une fois.",
  thisDevice: "Cet appareil",
  resetKeys: "Reconfigurer la messagerie sur cet appareil",
  resetKeysConfirm: "Reconfigurer la messagerie sécurisée sur cet appareil? Les messages envoyés avant maintenant ne s’ouvriront plus ici.",
  safetyNumber: "Numéro de sécurité",
  keyChanged: "numéro de sécurité modifié",
  documents: "Documents",
  documentsHint: "Chaque fichier est scellé au téléversement. S’il est modifié par la suite, le téléchargement est bloqué.",
  uploading: "Téléversement…",
  toastSent: "Message envoyé.",
  toastDocSaved: "Document enregistré.",
  docTypes: {
    bill_of_lading: "Connaissement",
    proof_of_delivery: "Preuve de livraison",
    invoice: "Facture",
    receipt: "Reçu",
    rate_confirmation: "Confirmation de tarif",
    packing_list: "Liste de colisage",
    customs: "Douanes",
    insurance: "Assurance",
    other: "Autre",
  },
  docType: "Type de document",
  docNumber: "Numéro",
  docNumberHint: "Numéro de connaissement, de facture ou de reçu",
  otherTypeLabel: "Quel est ce document?",
  otherTypeHint: "ex. reçu de carburant, billet de pesée, rapport d’inspection",
  amount: "Montant",
  currency: "Devise",
  download: "Télécharger",
  records: "Registres",
  recordsHint: "Tous les connaissements, factures et reçus au même endroit. Chaque fichier est vérifié avant son téléchargement.",
  allTypes: "Tous les types",
  exportCsv: "Exporter CSV",
  totals: "Totaux",
  orgRecord: "Registre de l’organisation",
  noDocuments: "Aucun document pour l’instant.",
  uploadedBy: "Téléversé par",
  date: "Date",
  file: "Fichier",
  linkedTo: "Lié à",
  toastTrip: "Votre position est partagée pour ce chargement.",
  toastTripStopped: "Partage de position arrêté.",
  emptyManager: "Les nouvelles demandes de changement du poste fournisseur s’affichent ici.",
  directoryHint:
    "Numéros déjà au dossier. N’utilisez pas un numéro qui arrive dans une demande.",
  confirmBytes: "Confirmer cette demande",
  signedSoFar: "Approuvé jusqu’ici par",
  nobody: "Personne pour l’instant",
  openPartnerPage: "Ouvrir la page partenaire",
  bytesLocked: "Approuvé",
  bytesLockedBody: "Chaque approbateur a confirmé avec son empreinte, son visage ou le NIP de son appareil. La page partenaire indique qui a approuvé et quand.",
  userVerification: "Confirmé par empreinte, visage ou NIP",
  yes: "Oui", // fr-review
  no: "Non", // fr-review
  noPartnerPage: "Pas encore de page partenaire",
  noPartnerPageBody: "La page partenaire apparaît une fois que toutes les personnes requises ont approuvé.",
  backToBoard: "Retour au tableau",
  noRequestOpen: "Aucune demande ouverte",
  pickFromBoard: "Choisissez-en une au bureau de la logistique.",
  serverDown: "Serveur injoignable",
  serverDownBody: "Le service est temporairement indisponible. Réessayez dans un instant.",
  passkeyCreated: "Clé d’accès créée pour ce compte.",
  creatingPasskey: "Création de la clé d’accès…",
  signingIn: "Connexion…",
  counterpartySearch: "Chercher un partenaire par nom, domaine courriel ou ville…",
  noCounterparty: "Aucun partenaire ne correspond.",
  onFileCount: "au dossier",
  pickCounterparty: "Choisir un partenaire",
  noteInOwnWords: "Qu’ont-ils demandé, et comment vous ont-ils joint?",
  sealPending: "pas encore envoyée",
  sealed: "envoyée et verrouillée",
  sealHint: "Une fois envoyée, la demande est verrouillée. La logistique la vérifie avant toute approbation.",
  phoneOnlyTitle: "Confirmez par téléphone",
  phoneOnlyBody: "Cette demande ne passe jamais par courriel. Confirmez en appelant le numéro au dossier :",
  submitted: "Envoyé à la logistique",
  emptyDirectory: "Aucun partenaire au dossier",
  emptyDirectorySupplier: "Demandez à la logistique d’ajouter des partenaires dans l’onglet Répertoire.",
  emptyDirectoryManager: "Ajoutez les entreprises avec qui vous travaillez, avec le numéro que vous connaissez déjà.",
  addContact: "Ajouter un partenaire",
  addContactHint: "Utilisez les coordonnées que vous avez déjà, jamais celles d’un message reçu.",
  contactName: "Nom du contact",
  bankOnFileOptional: "Banque au dossier (facultatif)",
  institution: "Institution",
  transit: "Transit",
  account: "Compte",
  contactAdded: "Partenaire ajouté",
  checkingHash: "Vérification…",
  hashVerified: "Inchangée depuis l’envoi",
  hashMismatch: "Modifiée après l’envoi",
  hashMismatchBody: "Cette demande a été modifiée après l’envoi. Ne l’approuvez pas. Demandez à l’expéditeur de la soumettre de nouveau.",
  canonicalPayload: "Ce qui change",
  // French counts zero as singular.
  approvalProgress: (done, needed) => `${done} ${done < 2 ? "approbation" : "approbations"} sur ${needed}`, // fr-review
  ceremonyHint: "Votre clé d’accès approuve exactement ce qui est affiché ici. Si quoi que ce soit change ensuite, cette approbation ne compte plus.",
  jevTitle: "Catégories suggérées",
  waitingPasskey: "En attente de la clé d’accès…",
  approvalRecorded: "Approbation enregistrée",
  secondSignerNeeded: "Un autre approbateur logistique doit signer ensuite.",
  revokeCase: "Révoquer le dossier",
  revokeCaseConfirm: "Révoquer ce dossier? Son reçu partenaire cessera de fonctionner.",
  cancel: "Annuler",
  dismiss: "Fermer",
  statusSent: "Statut envoyé",
  saveFailed: "Enregistrement impossible",
  nextStep: "Prochaine étape",
  reportDelay: "Signaler un retard",
  delivered: "Livré",
  deliveredBody: "Remettez les documents à la réception. Rien d’autre n’est requis pour ce chargement.",
  trailerPlate: "Remorque et plaque",
  sharingPosition: "Partagée",
  yourLoads: "Vos chargements",
  showAllLoads: "Tout afficher",
  correctStatus: "Corriger le statut",
  tripHint: "Utilise le GPS de ce téléphone. Gardez cette page ouverte pendant le trajet pour que la logistique et le réceptionnaire voient où se trouve le chargement.",
  newRequest: "Nouvelle demande",
  newRequestHint: "Consignez dans vos mots une demande faite par un partenaire. Un autre approbateur logistique doit l’approuver.",
  newLoad: "Nouveau chargement",
  newLoadHint: "Le chauffeur assigné le voit à la prochaine actualisation et reçoit une alerte.",
  loadRef: "Référence du chargement",
  origin: "Origine",
  destination: "Destination", // fr-review
  plate: "Plaque",
  trailer: "Remorque",
  unassigned: "Non assigné",
  createLoad: "Créer le chargement",
  loadCreated: "Chargement créé",
  noDrivers: "Aucun chauffeur dans l’équipe. Ajoutez-en un dans l’onglet Équipe.",
  requestedChange: "Changement demandé", // fr-review
  requestedChangeHint: "Saisissez ce que le partenaire a demandé. Les approbateurs le voient à côté de ce qui est au dossier.",
  editLoad: "Modifier ou transférer",
  saveChanges: "Enregistrer",
  handoffNote: "Lieu du transfert (facultatif)",
  handoffNoteHint: "ex. relais routier, Napanee (Ont.)",
  history: "Historique",
  noHistory: "Aucun changement pour l’instant.",
  lockedMoving: "Le quai, la destination et le scellé sont verrouillés pendant le trajet. Ouvrez une demande pour les modifier.",
  loadUpdated: "Chargement mis à jour",
  jobTitle: "Poste",
  jobTitleHint: "Choisissez une suggestion ou saisissez la vôtre.",
  edit: "Modifier",
  editTeammate: "Modifier le coéquipier",
  teammateUpdated: "Coéquipier mis à jour",
  eventHandoff: "Transfert",
  eventUpdated: "Modifié",
  fleet: "Flotte",
  dutyStatus: "Statut de service",
  dutyOff: "Hors service",
  dutySleeper: "Couchette",
  dutyOn: "En service, sans conduire",
  dutyDriving: "Conduite",
  drivingClock: "Conduite depuis la dernière pause",
  leftBeforeBreak: "Avant la pause obligatoire",
  breakDue: "Pause bientôt obligatoire",
  breakOwed: "Pause obligatoire",
  breakOwedBody: "8 heures de conduite atteintes. Arrêtez-vous 30 minutes consécutives avant de reprendre la route.",
  breakLeft: "Pause restante",
  overLimit: "Dépassement de",
  hosRule: "Règle : une pause de 30 minutes après 8 heures de conduite.",
  dutyLog: "Registre de service",
  dutyLogToday: "Registre de service du jour",
  dutyLogHint: "Chaque entrée est horodatée automatiquement et ne peut être ni modifiée ni antidatée. Pour corriger une erreur, ajoutez une note; l’entrée d’origine reste.",
  chainIntact: "Registre vérifié, aucune entrée modifiée",
  chainBroken: "Registre modifié à l’entrée",
  addNote: "Ajouter une note",
  notePlaceholder: "Ce qui s’est passé, p. ex. oublié de passer en service à 14 h 10",
  noteAdded: "Note ajoutée",
  correcting: "Note sur l’entrée",
  noDutyEntries: "Aucune entrée pour cette période.",
  sourceGps: "détecté par GPS",
  sourceStatus: "depuis une étape du trajet",
  sourceManager: "note de la logistique",
  dutyChanged: "Statut de service mis à jour",
  today: "Aujourd’hui",
  lastWeek: "7 derniers jours",
  dropAtFacility: "Déposer à un entrepôt ou une cour",
  facilityName: "Entrepôt ou cour",
  facilityHint: "p. ex. Hamilton Flour Exchange, porte 9",
  sealOnTrailer: "Numéro de scellé sur la remorque",
  sealBroken: "Scellé brisé ou absent",
  recordDrop: "Enregistrer le dépôt",
  handoffRecorded: "Transfert enregistré",
  sealException: "Anomalie de scellé enregistrée. L’équipe logistique a été avertie.",
  custodyChain: "Chaîne de possession",
  noCustody: "Aucun transfert pour l’instant.",
  handOff: "Transférer",
  toDriver: "À un chauffeur",
  toFacility: "À un entrepôt ou une cour",
  atFacility: "À",
  atFacilities: "Chargements aux entrepôts et cours",
  journey: "Trajet",
  changePhoto: "Changer la photo",
  addPhoto: "Ajouter une photo",
  photoUpdated: "Photo mise à jour",
  noActiveLoads: "Aucun chargement actif",
  eventCustody: "Possession",
  sealOk: "Scellé vérifié",
  sealBad: "Anomalie de scellé",
  trailHint: "Ligne pleine : le trajet réel du camion. Pointillés : l’itinéraire prévu.",
  referenceCode: "Code de référence", // fr-review
  referenceHint: "Lisez ce code à l’autre approbateur ou au partenaire pour confirmer qu’il s’agit de la même demande.",
  technicalDetails: "Détails techniques", // fr-review
  fullFingerprint: "Empreinte complète de la demande (SHA-256)", // fr-review
  currentValue: "Au dossier",
  newValue: "Demandé",
  unchanged: "inchangé",
  youApproved: "Vous avez approuvé cette demande",
  youApprovedBody: "Un autre approbateur doit maintenant l’approuver. Vous recevrez une alerte une fois terminé.",
  callRecordLocked: "Le compte rendu d’appel est verrouillé, car cette demande a déjà une approbation.",
  calledBy: "Compte rendu d’appel",
  mailReminder: "Un courriel d’apparence authentique ne prouve pas qu’une demande est réelle. Confirmez en appelant le numéro au dossier.",
  notDelivered: "Ne peut pas encore lire les nouveaux messages (n’a pas ouvert ce dossier)",
  verifyPeople: "Vérifier vos interlocuteurs",
  verifyPeopleHint: "Comparez ces numéros avec chaque personne, en personne ou par téléphone. S’ils correspondent, personne n’intercepte vos messages.",
  flagText: {
    "FREE_EMAIL_DOMAIN": "Envoyé depuis une adresse courriel gratuite ({email})",
    "LOOKALIKE_DOMAIN": "Adresse trompeuse : {domain} imite {onFile}",
    "DOMAIN_NOT_ON_FILE": "Envoyé depuis {domain}, et non depuis l’adresse au dossier ({onFile})",
    "DOMAIN_NOT_ON_FILE_SHORT": "Pas envoyé depuis l’adresse au dossier ({onFile})",
    "HOMOGLYPH": "Utilise des lettres trompeuses d’un autre alphabet",
    "URGENCY_OR_SECRECY": "Vous presse d’agir vite ou de ne pas appeler",
    "PAYMENT_DETAIL_CHANGE": "Demande de changer la destination des paiements",
    "ON_FILE_MISMATCH": "{field} : ne correspond pas au dossier",
    "CREDENTIAL_ASK": "Demande un identifiant, un code ou un lien d’accès",
    "OT_REMOTE_ACCESS": "Demande un accès à distance aux systèmes de l’usine ou de l’entrepôt",
    "NEW_CARRIER": "Présente un transporteur que vous n’avez peut-être jamais utilisé",
    "DESTINATION_OR_DOCK_CHANGE": "Change un quai, une cour ou une adresse de livraison",
    "DOCUMENT_OR_SEAL_CHANGE": "Change un numéro de scellé, un connaissement ou une preuve de livraison",
    "MAIL_AUTH_NOT_CHECKED": "Un courriel d’apparence authentique ne prouve pas qu’une demande est réelle. Confirmez en appelant le numéro au dossier.",
  },
  jevText: {
    "payment-redirection": "Détournement de paiement",
    "urgency": "Pression pour agir vite",
    "carrier-introduction": "Nouveau transporteur",
    "route-change": "Changement d’itinéraire",
    "access-request": "Demande d’accès",
  },
  updated: "Mise à jour",
  locationDenied: "La localisation est bloquée. Autorisez-la pour ce site dans les réglages du navigateur, puis réessayez.",
  locationUnsupported: "Ce navigateur ne peut pas partager la position. Ouvrez SupplyChek dans Chrome ou Safari sur votre téléphone.",
  locationUnavailable: "Impossible d’obtenir une position GPS. Le partage reprend dès que le téléphone capte un signal.",
  agoJustNow: "à l’instant",
  agoSeconds: "il y a {n} s",
  agoMinutes: "il y a {n} min",
  agoHours: "il y a {n} h",
  agoDays: "il y a {n} j",
  openInMaps: "Ouvrir dans Maps",
  noPosition: "Aucune position partagée",
  showOnMap: "Voir sur la carte",
  noTemplates: "Aucun modèle pour l’instant. Remplissez une demande, nommez-la et enregistrez-la pour la réutiliser.",
  notUsed: "non utilisée pour ce rôle",
  received: "Reçue",
  approvalsColumn: "Approbations",
  approvalsOf: "{done} sur {needed}",
  yourRequests: "Vos demandes",
  yourRequestsHint: "Tout ce que vous avez envoyé à la logistique, et où en est chaque demande.",
  noRequestsYet: "Vous n’avez encore envoyé aucune demande.",
  loggedRequest: "La demande telle que consignée",
  loggedRequestHint: "Ce que le partenaire a demandé, dans les mots de la personne qui l’a consignée.",
  late: "En retard",
  atWarehouse: "À un entrepôt",
  lotStored: "Entreposé",
  lotStaged: "Prêt pour le ramassage",
  lotOnHold: "En attente",
  receiptAuthentic: "Authentique",
  stepText: {
    "bank_change.stop": "Arrêtez. Ne modifiez rien dans votre système de paiement.", // fr-review
    "bank_change.find_number": "Trouvez le numéro de téléphone du fournisseur ou du client dans votre propre répertoire ou sur la dernière facture payée, pas dans ce message.", // fr-review
    "bank_change.call": "Appelez ce numéro et demandez les comptes fournisseurs ou le gestionnaire responsable des opérations bancaires.", // fr-review
    "bank_change.read_back": "Relisez seulement les chiffres que vous avez déjà au dossier et demandez si un changement a été demandé.", // fr-review
    "bank_change.secure_update": "Si le changement est confirmé, faites envoyer les nouvelles coordonnées par votre canal sécurisé habituel et exigez l’approbation d’un deuxième gestionnaire avant d’enregistrer.", // fr-review
    "destination_change.hold_driver": "Ne dites pas encore au chauffeur de changer de route.", // fr-review
    "destination_change.call": "Appelez l’expéditeur ou le destinataire au numéro inscrit dans votre TMS ou votre liste de partenaires, pas à celui du courriel.", // fr-review
    "destination_change.confirm_dock": "Confirmez le quai, l’entrée de la cour et le rendez-vous avec la personne responsable de la réception.", // fr-review
    "destination_change.update_load": "Si le changement est réel, mettez à jour le chargement dans votre système et avisez le chauffeur par votre ligne de répartition habituelle.", // fr-review
    "destination_change.second_review": "Faites vérifier par une deuxième personne les chargements de grande valeur ou à température contrôlée avant de les libérer.", // fr-review
    "credential_request.no_links": "Ne cliquez sur aucun lien et n’ouvrez aucune pièce jointe de ce message.", // fr-review
    "credential_request.call": "Appelez votre soutien informatique ou le responsable du partenaire au numéro déjà au dossier.", // fr-review
    "credential_request.ask_sent": "Demandez si une demande d’accès a été envoyée de leur part aujourd’hui.", // fr-review
    "credential_request.normal_process": "Si l’accès est nécessaire, créez-le par votre processus habituel de gestion des identités, avec un deuxième approbateur lorsque la politique l’exige.", // fr-review
    "credential_request.log": "Consignez ce que vous avez vérifié et qui l’a approuvé.", // fr-review
    "new_carrier.hold_load": "N’attribuez pas le chargement tant que le transporteur n’est pas vérifié.", // fr-review
    "new_carrier.call": "Appelez votre courtier habituel ou le contact du client au dossier.", // fr-review
    "new_carrier.check_records": "Vérifiez l’assurance, les permis d’exploitation et les chargements antérieurs dans vos propres dossiers.", // fr-review
    "new_carrier.onboard": "Si vous devez utiliser un nouveau transporteur, remplissez votre liste de vérification d’intégration et obtenez une double approbation.", // fr-review
    "new_carrier.tell_driver": "N’avisez le chauffeur qu’une fois la confirmation de la répartition inscrite dans votre système.", // fr-review
    "ot_remote.no_install": "N’installez aucun logiciel et n’ouvrez aucune règle de pare-feu à partir de ce message.", // fr-review
    "ot_remote.call": "Appelez le fournisseur ou le responsable de l’entretien à l’interne au numéro inscrit dans votre liste d’équipements ou sur le dernier bon de travail.", // fr-review
    "ot_remote.match_ticket": "Demandez un numéro de billet ou de changement et comparez-le à votre système.", // fr-review
    "ot_remote.schedule": "Si l’accès est approuvé, planifiez-le en présence de l’équipe d’entretien et consignez la session.", // fr-review
    "ot_remote.review_logs": "Examinez les journaux une fois la session terminée.", // fr-review
    "first_order_credit.pause": "Suspendez l’expédition jusqu’à ce que le crédit soit approuvé selon votre processus habituel.", // fr-review
    "first_order_credit.call_references": "Appelez les références commerciales à des numéros que vous trouvez vous-même, pas à ceux de la demande de crédit.", // fr-review
    "first_order_credit.confirm_business": "Confirmez l’existence de l’entreprise avec votre directeur des ventes, à l’aide des contacts déjà au dossier.", // fr-review
    "first_order_credit.prepay": "Si la politique le permet, commencez par un paiement à l’avance ou à la livraison jusqu’à ce que le crédit soit établi.", // fr-review
    "first_order_credit.document": "Notez qui a approuvé toute exception.", // fr-review
    "truck_status_update.check_tracker": "Vérifiez d’abord votre TMS ou votre outil de suivi.", // fr-review
    "truck_status_update.call": "Appelez le chauffeur ou la répartition du transporteur au numéro déjà au dossier.", // fr-review
    "truck_status_update.confirm_load": "Confirmez la position, le scellé et, si le chargement est réfrigéré, la température.", // fr-review
    "truck_status_update.update_board": "Ne mettez votre tableau à jour qu’après une confirmation verbale sur une ligne que vous connaissez.", // fr-review
    "truck_status_update.keep_email": "Conservez le courriel comme trace, mais ne le considérez pas comme une autorisation.", // fr-review
    "schedule_only.compare": "Comparez la demande au rendez-vous déjà inscrit dans le système.", // fr-review
    "schedule_only.call": "Appelez la réception ou le transporteur au numéro déjà au dossier.", // fr-review
    "schedule_only.confirm_slot": "Confirmez la date, l’heure, la porte de quai et le numéro du bon de commande.", // fr-review
    "schedule_only.update_slot": "Modifiez la plage horaire dans votre outil de planification après un accord verbal.", // fr-review
    "schedule_only.notify_driver": "Avisez le chauffeur par votre canal habituel.", // fr-review
    "bol_pod_alter.hold_documents": "N’acceptez aucun document modifié avant de l’avoir vérifié.", // fr-review
    "bol_pod_alter.call": "Appelez l’expéditeur et le destinataire aux numéros inscrits sur le connaissement original ou dans votre répertoire.", // fr-review
    "bol_pod_alter.compare": "Comparez le scellé, le nombre de pièces et les relevés de température aux notes du chauffeur.", // fr-review
    "bol_pod_alter.reissue": "Si une correction est légitime, demandez au partenaire de produire un nouveau document par votre portail documentaire ou au numéro de télécopieur au dossier.", // fr-review
    "bol_pod_alter.attach": "Numérisez la version vérifiée et joignez-la au dossier du chargement.", // fr-review
    "seed.bank_call": "Appelez le numéro déjà au dossier. N’utilisez pas un numéro écrit dans le message.", // fr-review
    "seed.bank_read_back": "Relisez l’institution, le transit et le compte. Demandez de confirmer les derniers chiffres de l’ancien compte.", // fr-review
    "seed.bank_who": "Inscrivez le nom de la personne à qui vous avez parlé.", // fr-review
    "seed.dock_call": "Appelez le planificateur au dossier, pas le numéro du message.", // fr-review
    "seed.dock_confirm": "Confirmez la porte de quai et le scellé qui devrait encore être sur la remorque.", // fr-review
    "seed.dock_who": "Inscrivez qui a confirmé l’arrêt.", // fr-review
    "seed.access_call": "Appelez la personne au dossier et demandez-lui si elle a envoyé une demande d’accès.", // fr-review
    "seed.access_no_link": "N’ouvrez pas le lien contenu dans le message.", // fr-review
    "seed.access_who": "Inscrivez à qui vous avez parlé.", // fr-review
    "seed.carrier_call": "Appelez l’expéditeur au dossier et demandez quel transporteur est réservé.", // fr-review
    "seed.carrier_check": "Vérifiez le nom du transporteur dans le répertoire.", // fr-review
    "seed.carrier_who": "Inscrivez qui a confirmé le camion.", // fr-review
    "seed.ot_call": "Appelez le responsable de l’usine au dossier avant que quiconque partage une session à distance.", // fr-review
    "seed.ot_window": "Confirmez la plage de travail et la machine concernée.", // fr-review
    "seed.credit_call": "Appelez le contact des ventes au dossier avant d’accorder du crédit.", // fr-review
    "seed.status_match": "Vérifiez que le numéro de chargement correspond au tableau avant d’agir sur une note de statut.", // fr-review
    "seed.schedule_check": "Comparez le rendez-vous au calendrier des quais.", // fr-review
    "seed.bol_call": "Appelez le destinataire au dossier avant d’accepter un scellé ou un connaissement modifié.", // fr-review
    "seed.call_on_file": "Appelez le numéro déjà au dossier.", // fr-review
  },
  publicReceipt: {
    pageTitle: "Reçu de vérification SupplyChek", // fr-review
    approved: {
      bank_change: "Changement bancaire approuvé", // fr-review
      destination_change: "Changement de destination approuvé", // fr-review
      credential_request: "Demande d’accès approuvée", // fr-review
      new_carrier: "Nouveau transporteur approuvé", // fr-review
      ot_remote: "Accès à distance à l’usine approuvé", // fr-review
      first_order_credit: "Crédit de première commande approuvé", // fr-review
      truck_status_update: "État du camion approuvé", // fr-review
      schedule_only: "Changement d’horaire approuvé", // fr-review
      bol_pod_alter: "Changement de connaissement ou de scellé approuvé", // fr-review
    },
    codeCheck: "Référence {code}. Demandez à votre contact de lire sa référence à voix haute. Si les deux correspondent, vous regardez la même approbation.", // fr-review
    authentic: "Reçu authentique", // fr-review
    checking: "Vérification de l’authenticité…", // fr-review
    notConfirmed: "L’authenticité de ce reçu n’a pas pu être confirmée", // fr-review
    badSignature: "La signature de ce reçu n’est pas valide. Ne vous y fiez pas.", // fr-review
    mismatch: "Les renseignements signés ne correspondent pas à ce reçu. Ne vous y fiez pas.", // fr-review
    checkUnavailable: "La signature n’a pas pu être vérifiée pour le moment. Rechargez la page pour réessayer.", // fr-review
    summary: "Résumé (numéros sensibles partiellement masqués)", // fr-review
    confirmedByPhone: "Confirmé par téléphone", // fr-review
    approvers: "Approbateurs", // fr-review
    twoPerson: "Approbation par deux personnes", // fr-review
    userVerified: "Chaque approbateur a confirmé avec son empreinte, son visage ou son NIP", // fr-review
    issued: "Émis le {date}", // fr-review
    receiptId: "Identifiant du reçu", // fr-review
    unavailable: "Reçu non disponible", // fr-review
    loadFailed: "Impossible de charger le reçu.", // fr-review
    loading: "Chargement du reçu…", // fr-review
    notFoundPageTitle: "SupplyChek : reçu introuvable", // fr-review
    notFound: "Reçu introuvable", // fr-review
    notFoundBody: "Ce lien de vérification est invalide, révoqué ou expiré. Demandez à l’expéditeur un lien de reçu à jour.", // fr-review
    figureLink: "Lien de vérification", // fr-review
    figureToken: "Jeton", // fr-review
    figureIssued: "Reçus émis", // fr-review
    figureNoMatch: "0 résultat", // fr-review
    fields: {
      institution: "Numéro d’institution", // fr-review
      transit: "Numéro de transit", // fr-review
      account: "Numéro de compte", // fr-review
      seal: "Numéro de scellé", // fr-review
      access: "Accès", // fr-review
    },
  },
};

const MAP = { en, fr } as const;

type I18nContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Messages;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function readStoredLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = readStoredLang();
    setLangState(stored);
    document.documentElement.lang = stored;
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: MAP[lang],
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("Missing I18nProvider");
  return ctx;
}

export function roleTitle(role: string, t: Messages): string {
  switch (role) {
    case "supplier":
      return t.supplier;
    case "logistics":
      return t.logistics;
    case "warehouse":
      return t.warehouse;
    case "driver":
      return t.driver;
    case "receiver":
      return t.receiver;
    case "admin":
      return t.admin;
    default:
      return role;
  }
}

export function caseStatusTitle(status: string, t: Messages): string {
  switch (status) {
    case "draft":
      return t.statusDraft;
    case "flagged":
      return t.statusFlagged;
    case "oob_pending":
      return t.statusOob;
    case "pending_approval":
      return t.statusPending;
    case "pending_second":
      return t.statusSecond;
    case "fully_approved":
      return t.statusApproved;
    case "rejected":
      return t.statusRejected;
    case "revoked":
      return t.statusRevoked;
    default:
      return status;
  }
}

export function dutyStatusTitle(status: string | null, t: Messages): string {
  switch (status) {
    case "off_duty":
      return t.dutyOff;
    case "sleeper_berth":
      return t.dutySleeper;
    case "on_duty":
      return t.dutyOn;
    case "driving":
      return t.dutyDriving;
    default:
      return status ?? "";
  }
}

export function loadStatusTitle(status: string, t: Messages): string {
  switch (status) {
    case "scheduled":
      return t.scheduled;
    case "loaded":
      return t.loaded;
    case "rolling":
      return t.rolling;
    case "fifteen_min":
      return t.away;
    case "arrived":
      return t.arrived;
    case "delayed":
      return t.delayed;
    case "at_facility":
      return t.atWarehouse;
    default:
      return status;
  }
}

/** The field names used in requests, in the reader's language. */
export function fieldTitle(key: string, t: Messages): string {
  const names: Record<string, string> = {
    institution: t.institution,
    transit: t.transit,
    account: t.account,
    dock: t.dock,
    destination: t.destination,
    carrier: t.carrier,
    seal: t.seal,
  };
  return names[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

/** A warning sign in the reader's language. Unknown legacy text is shown as it was stored. */
export function flagTitle(flag: FlagView, t: Messages): string {
  if (flag.code === "OTHER") return flag.text ?? "";
  const key = flag.code === "DOMAIN_NOT_ON_FILE" && !flag.params.domain ? "DOMAIN_NOT_ON_FILE_SHORT" : flag.code;
  const template = t.flagText[key] ?? flag.code;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    name === "field" ? fieldTitle(flag.params.field ?? "", t) : (flag.params[name] ?? ""),
  );
}

/** A checklist step in the reader's language. A saved step with no code is shown as it was stored. */
export function stepTitle(step: string, t: Messages): string {
  return isStepCode(step) ? t.stepText[step] : step;
}

export function jevTitle(label: string, t: Messages): string {
  return t.jevText[label] ?? label;
}

/** "2 min ago" / "il y a 2 min". */
export function timeAgo(iso: string | null | undefined, t: Messages, now = Date.now()): string {
  if (!iso) return "—";
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const say = (template: string, n: number) => template.replace("{n}", String(n));
  if (seconds < 5) return t.agoJustNow;
  if (seconds < 60) return say(t.agoSeconds, seconds);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return say(t.agoMinutes, minutes);
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? say(t.agoHours, hours) : say(t.agoDays, Math.floor(hours / 24));
}

/** Inventory lot status in plain words. Unknown values are shown in sentence case. */
export function lotStatusTitle(status: string, t: Messages): string {
  const key = status.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (key === "stored") return t.lotStored;
  if (key === "staged_out" || key === "staged") return t.lotStaged;
  if (key === "on_hold" || key === "hold") return t.lotOnHold;
  const text = status.trim().toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
