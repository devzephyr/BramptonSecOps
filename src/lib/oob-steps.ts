/**
 * Call-checklist steps, as codes. The words live in i18n (`stepText`), so a French desk reads French.
 * Cases opened before codes existed saved the English sentence; `toStep` maps those back to a code.
 *
 * The sentences below are the ones already saved on cases. Keep them as they are, even if the
 * wording in i18n changes, or older cases stop matching.
 */
const SAVED_SENTENCES = {
  "bank_change.stop": "Stop. Do not change anything in your payment system.",
  "bank_change.find_number":
    "Find the supplier or customer phone number in your own directory or last paid invoice, not in this message.",
  "bank_change.call":
    "Call that number and ask for accounts payable or the manager who handles banking.",
  "bank_change.read_back":
    "Read back only the digits you already have on file and ask whether any change was requested.",
  "bank_change.secure_update":
    "If they confirm a change, have them send updated details through your normal secure channel and require a second manager sign-off before saving.",

  "destination_change.hold_driver": "Do not tell the driver to divert yet.",
  "destination_change.call":
    "Call the shipper or receiver using the number in your TMS or partner list, not in the email.",
  "destination_change.confirm_dock":
    "Confirm dock, yard gate, and appointment with whoever runs receiving.",
  "destination_change.update_load":
    "If the change is real, update the load in your system and notify the driver by your normal dispatch line.",
  "destination_change.second_review":
    "Have a second person review high-value or temperature-controlled loads before release.",

  "credential_request.no_links":
    "Do not click links or open attachments from this message.",
  "credential_request.call":
    "Call your IT help desk or the partner manager using the number already on file.",
  "credential_request.ask_sent":
    "Ask whether they sent any access request today.",
  "credential_request.normal_process":
    "If access is needed, create it through your normal identity process with a second approver when policy requires.",
  "credential_request.log": "Log what you verified and who approved it.",

  "new_carrier.hold_load":
    "Do not assign the load until the carrier is verified.",
  "new_carrier.call":
    "Call your regular broker or the customer contact on file.",
  "new_carrier.check_records":
    "Check insurance, authority, and past loads in your own records.",
  "new_carrier.onboard":
    "If you must use a new carrier, complete your onboarding checklist and get dual approval.",
  "new_carrier.tell_driver":
    "Tell the driver only after dispatch confirms in your system.",

  "ot_remote.no_install":
    "Do not install software or open firewall rules from this message.",
  "ot_remote.call":
    "Call the vendor or internal maintenance lead using the number on your asset list or last work order.",
  "ot_remote.match_ticket":
    "Ask for a ticket or change number and match it to your system.",
  "ot_remote.schedule":
    "If access is approved, schedule it with maintenance present and log the session.",
  "ot_remote.review_logs": "Review logs after the session ends.",

  "first_order_credit.pause":
    "Pause shipment until credit is approved through your normal process.",
  "first_order_credit.call_references":
    "Call trade references using numbers you look up, not numbers in the application.",
  "first_order_credit.confirm_business":
    "Confirm the business with your sales manager using contacts already on file.",
  "first_order_credit.prepay":
    "Start with prepay or COD if policy allows until credit is established.",
  "first_order_credit.document": "Document who approved any exception.",

  "truck_status_update.check_tracker": "Check your TMS or tracker first.",
  "truck_status_update.call":
    "Call the driver or carrier dispatch on the number already on file.",
  "truck_status_update.confirm_load":
    "Confirm location, seal, and temperature if the load is refrigerated.",
  "truck_status_update.update_board":
    "Update your board only after verbal confirmation on your known line.",
  "truck_status_update.keep_email":
    "Keep the email as a record but do not treat it as authorization.",

  "schedule_only.compare":
    "Compare the request to your existing appointment in the system.",
  "schedule_only.call":
    "Call receiving or the carrier on the number already on file.",
  "schedule_only.confirm_slot":
    "Confirm date, time, dock door, and PO reference.",
  "schedule_only.update_slot":
    "Update the slot in your scheduling tool after verbal OK.",
  "schedule_only.notify_driver":
    "Notify the driver through your normal channel.",

  "bol_pod_alter.hold_documents":
    "Do not accept altered documents until verified.",
  "bol_pod_alter.call":
    "Call the shipper and receiver using numbers on the original BOL or your directory.",
  "bol_pod_alter.compare":
    "Compare seal, piece count, and temperature readings with driver notes.",
  "bol_pod_alter.reissue":
    "If a correction is legitimate, have the partner reissue through your document portal or fax on file.",
  "bol_pod_alter.attach":
    "Scan and attach the verified version to the load file.",

  // The shorter checklists on the seeded cases.
  "seed.bank_call":
    "Call the number already on file. Do not use a number written in the message.",
  "seed.bank_read_back":
    "Read back the institution, transit, and account. Ask them to confirm the old account ending.",
  "seed.bank_who": "Write the name of the person you spoke with.",
  "seed.dock_call": "Call the planner on file, not the number in the message.",
  "seed.dock_confirm":
    "Confirm the dock door and the seal that should still be on the trailer.",
  "seed.dock_who": "Write who confirmed the stop.",
  "seed.access_call":
    "Call the person on file and ask if they sent an access request.",
  "seed.access_no_link": "Do not open the link in the message.",
  "seed.access_who": "Write who you spoke with.",
  "seed.carrier_call":
    "Call the shipper on file and ask which carrier is booked.",
  "seed.carrier_check": "Check the carrier name against the directory.",
  "seed.carrier_who": "Write who confirmed the truck.",
  "seed.ot_call":
    "Call the plant lead on file before anyone shares a remote session.",
  "seed.ot_window": "Confirm the work window and which machine.",
  "seed.credit_call": "Call the sales contact on file before extending credit.",
  "seed.status_match":
    "Match the load number to the board before you act on a status note.",
  "seed.schedule_check": "Check the appointment against the dock calendar.",
  "seed.bol_call":
    "Call the receiver on file before accepting a changed seal or bill.",
  "seed.call_on_file": "Call the number already on file.",
} as const;

export type StepCode = keyof typeof SAVED_SENTENCES;

export const STEP_CODES = Object.keys(SAVED_SENTENCES) as StepCode[];

const CODE_BY_SENTENCE = new Map<string, StepCode>(
  STEP_CODES.map((code) => [SAVED_SENTENCES[code], code]),
);

export function isStepCode(value: string): value is StepCode {
  return Object.hasOwn(SAVED_SENTENCES, value);
}

/** A saved step as its code. Text that matches no known step is returned unchanged, never dropped. */
export function toStep(saved: string): string {
  if (isStepCode(saved)) return saved;
  // Three steps were first saved with a dash where the wording now has a comma.
  const sentence = saved.split("—").join(", ");
  return CODE_BY_SENTENCE.get(sentence) ?? saved;
}
