# Copy pass

Every wording change on this branch since `812d741`, by screen. New French is marked `fr-review` in the source and listed in `fr-review.md`.

- Alerts and load history are saved when they happen, so older rows keep the old wording.
- Errors that only a malformed request can trigger were left as they were.

## Landing page

| English before | English after | French before | French after |
|---|---|---|---|
| Log supply-chain change requests, confirm them on the phone number already on file, and require two passkey approvals before anyone acts. | Check bank, dock and carrier changes before the load moves. | (none) | Vérifiez les changements de banque, de quai et de transporteur avant le départ du chargement. |
| How it works | (unchanged) | (none) | Comment ça marche |
| 1. Log the change request. | (unchanged) | (none) | 1. Consignez la demande de changement. |
| 2. Call the number already on file. | (unchanged) | (none) | 2. Appelez le numéro déjà au dossier. |
| 3. Two different people approve with a passkey. | (unchanged) | (none) | 3. Deux personnes différentes approuvent avec une clé d’accès. |
| Two passkeys, one shared release | Two approvals before the dock changes | (none) | Deux approbations avant le changement de quai |
| A change request passes a callback on file, splits into two independent approver tracks, and waits until both passkeys reach a single vertical release bar before moving the dock. | Request, call, then two approvers. The dock changes only when both approve. | (none) | Demande, appel, puis deux approbateurs. Le quai ne change que si les deux approuvent. |
| Request | (unchanged) | (none) | Demande |
| Callback | Call | (none) | Appel |
| Approver 1 | (unchanged) | (none) | Approbateur 1 |
| Approver 2 | (unchanged) | (none) | Approbateur 2 |
| Release | Approved | (none) | Approuvé |
| Dock | (unchanged) | (none) | Quai |
| Sign in with a passkey | Sign in with passkey | (none) | Connexion avec clé d’accès |
| SupplyChek is a private verification service. It is not a government certification. | SupplyChek is a private service, not a government agency. | (none) | SupplyChek est un service privé, pas un organisme gouvernemental. |

## Public receipt

| English before | English after | French before | French after |
|---|---|---|---|
| Issued by SupplyChek. Not a government certification. | SupplyChek is a private service, not a government agency. | Émis par SupplyChek. Il ne s’agit pas d’une certification gouvernementale. | SupplyChek est un service privé, pas un organisme gouvernemental. |
| Proof that this change was checked and approved before anyone acted on it | (removed) | Preuve que ce changement a été vérifié et approuvé avant toute action | (removed) |
| Request | (removed) | Demande | (removed) |
| Summary (sensitive numbers partly hidden) | (removed) | Résumé (numéros sensibles partiellement masqués) | (removed) |
| Ask your contact to read you their code. If it matches, you are both looking at the same approved request. | Read this code to your contact. It should match theirs. | Demandez à votre contact de vous lire son code. S’il correspond, vous regardez tous les deux la même demande approuvée. | Lisez ce code à votre contact. Il devrait correspondre au sien. |
| Approvers | (removed) | Approbateurs | (removed) |
| Two-person approval | (removed) | Approbation par deux personnes | (removed) |
| Each approver confirmed with fingerprint, face, or PIN | (removed) | Chaque approbateur a confirmé avec son empreinte, son visage ou son NIP | (removed) |
| This verification link is invalid, revoked, or has expired. Ask the sender for a current receipt link. | This link is wrong, expired or revoked. Ask the sender for a new one. | Ce lien de vérification est invalide, révoqué ou expiré. Demandez à l’expéditeur un lien de reçu à jour. | Ce lien est erroné, expiré ou révoqué. Demandez-en un nouveau à l’expéditeur. |
| (new) | Bank change approved | (none) | Changement bancaire approuvé |
| (new) | Destination change approved | (none) | Changement de destination approuvé |
| (new) | Access request approved | (none) | Demande d’accès approuvée |
| (new) | New carrier approved | (none) | Nouveau transporteur approuvé |
| (new) | Plant remote access approved | (none) | Accès à distance à l’usine approuvé |
| (new) | First-order credit approved | (none) | Crédit de première commande approuvé |
| (new) | Truck status approved | (none) | État du camion approuvé |
| (new) | Schedule change approved | (none) | Changement d’horaire approuvé |
| (new) | Bill or seal change approved | (none) | Changement de connaissement ou de scellé approuvé |
| (new) | Approved by {org} | (none) | Approuvé par {org} |
| (new) | No passkey | (none) | Sans clé d’accès |
| (new) | Passkey | (none) | Clé d’accès |

## Sign-in

| English before | English after | French before | French after |
|---|---|---|---|
| Verified operations for food and cold-chain logistics | Food and cold-chain logistics | Opérations vérifiées pour la logistique alimentaire et la chaîne du froid | Logistique alimentaire et chaîne du froid |
| Use the enrollment code from your admin to create a passkey on this device. | Get your enrollment code from your admin. | Utilisez le code d’inscription de votre admin pour créer une clé d’accès sur cet appareil. | Demandez votre code d’inscription à votre admin. |
| Save this enrollment code. It is shown once. Then create your passkey below. | Save this code. It won't be shown again. Then create your passkey. | Conservez ce code d’inscription. Il n’est affiché qu’une fois. Créez ensuite votre clé d’accès ci-dessous. | Conservez ce code. Il ne sera plus affiché. Créez ensuite votre clé d’accès. |
| Every bank, dock and carrier change is checked against the number on file, then signed by two people before anyone acts on it. | (removed) | Chaque changement bancaire, de quai ou de transporteur est vérifié auprès du numéro au dossier, puis signé par deux personnes avant toute action. | (removed) |
| The passkey request was cancelled or did not complete. | Passkey not confirmed | La demande de clé d’accès a été annulée ou n’a pas abouti. | Clé d’accès non confirmée |
| From your admin, for first-time setup | (removed) | Fourni par votre admin, pour la première configuration | (removed) |
| Start a new organization. You become its admin. | You'll be the admin. | Démarrez une nouvelle organisation. Vous en devenez l’admin. | Vous en serez l’admin. |
| Enter your username and organization. | (removed) | Saisissez votre nom d’utilisateur et votre organisation. | (removed) |
| Server not reachable | SupplyChek is unavailable | Serveur injoignable | SupplyChek n’est pas disponible |
| The service is temporarily unavailable. Try again in a moment. | Try again in a moment. | Le service est temporairement indisponible. Réessayez dans un instant. | Réessayez dans un instant. |
| Passkey created for this account. | Passkey created. | Clé d’accès créée pour ce compte. | Clé d’accès créée. |

## Logistics desk

| English before | English after | French before | French after |
|---|---|---|---|
| Nothing here yet. | (removed) | Rien ici pour le moment. | (removed) |
| High-risk changes need two different approvers. Each approves with their own passkey. | High-risk changes need two different people to approve. | Les changements à risque exigent deux approbateurs différents, chacun avec sa propre clé d’accès. | Les changements à risque doivent être approuvés par deux personnes différentes. |
| Two approvers | (removed) | Deux approbateurs | (removed) |
| Docks and seals shown here only change through an approved change request. | (removed) | Les quais et scellés affichés ici ne changent que par une demande de changement approuvée. | (removed) |
| New change requests from the supplier desk show up here. | (removed) | Les nouvelles demandes de changement du poste fournisseur s’affichent ici. | (removed) |
| Approved | (removed) | Approuvé | (removed) |
| Each approver confirmed with their fingerprint, face, or device PIN. The partner page shows who approved and when. | (removed) | Chaque approbateur a confirmé avec son empreinte, son visage ou le NIP de son appareil. La page partenaire indique qui a approuvé et quand. | (removed) |
| The partner page appears once everyone required has approved. | Waiting for approval. | La page partenaire apparaît une fois que toutes les personnes requises ont approuvé. | En attente d’approbation. |
| Log a request a partner made, in your own words. A different logistics approver must approve it. | You can't approve a request you log yourself. | Consignez dans vos mots une demande faite par un partenaire. Un autre approbateur logistique doit l’approuver. | Vous ne pouvez pas approuver une demande que vous consignez vous-même. |
| The assigned driver sees it on their next refresh and gets an alert. | (removed) | Le chauffeur assigné le voit à la prochaine actualisation et reçoit une alerte. | (removed) |
| No drivers on the team yet. Add one in the Team tab. | No drivers yet. Add one in the Team tab. | Aucun chauffeur dans l’équipe. Ajoutez-en un dans l’onglet Équipe. | Aucun chauffeur pour l’instant. Ajoutez-en un dans l’onglet Équipe. |

## New request and templates

| English before | English after | French before | French after |
|---|---|---|---|
| Shared with your team. Pick one to fill the form. | Shared with your team. | Partagés avec votre équipe. Choisissez-en un pour remplir le formulaire. | Partagés avec votre équipe. |
| Describe the change in your own words. Don't paste the email. Once sent, the request is locked; any change restarts approval. | Use your own words. Don't paste the email. | Décrivez le changement dans vos mots. Ne collez pas le courriel. Une fois envoyée, la demande est verrouillée; toute modification relance l’approbation. | Utilisez vos propres mots. Ne collez pas le courriel. |
| not sent yet | (removed) | pas encore envoyée | (removed) |
| sent and locked | (removed) | envoyée et verrouillée | (removed) |
| Once sent, the request is locked. Logistics checks it before anyone approves. | You can't edit a request after sending it. | Une fois envoyée, la demande est verrouillée. La logistique la vérifie avant toute approbation. | Une demande envoyée ne peut plus être modifiée. |
| This request never goes out by email. Confirm by calling the number on file: | Call the number on file, not one from the message: | Cette demande ne passe jamais par courriel. Confirmez en appelant le numéro au dossier : | Appelez le numéro au dossier, pas celui du message : |
| Type what the partner asked for. Approvers see it side by side with what is on file. | (removed) | Saisissez ce que le partenaire a demandé. Les approbateurs le voient à côté de ce qui est au dossier. | (removed) |
| No templates yet. Fill in a request below, name it, and save it to reuse later. | No templates yet. | Aucun modèle pour l’instant. Remplissez une demande, nommez-la et enregistrez-la pour la réutiliser. | Aucun modèle pour l’instant. |
| Everything you've sent to logistics, and where each one stands. | (removed) | Tout ce que vous avez envoyé à la logistique, et où en est chaque demande. | (removed) |
| You haven't sent any requests yet. | No requests yet. | Vous n’avez encore envoyé aucune demande. | Aucune demande pour l’instant. |

## Directory

| English before | English after | French before | French after |
|---|---|---|---|
| Numbers already on file. Do not use a number that arrives inside a request. | Never use a phone number that came with a request. | Numéros déjà au dossier. N’utilisez pas un numéro qui arrive dans une demande. | N’utilisez jamais un numéro de téléphone reçu avec une demande. |
| No counterparties on file yet | No partners yet | Aucun partenaire au dossier | Aucun partenaire pour l’instant |
| Ask logistics staff to add counterparties in the Directory tab. | Ask logistics to add one. | Demandez à la logistique d’ajouter des partenaires dans l’onglet Répertoire. | Demandez à la logistique d’en ajouter un. |
| Add the companies you deal with, using the phone number you already trust. | Add a company, using a phone number you already trust. | Ajoutez les entreprises avec qui vous travaillez, avec le numéro que vous connaissez déjà. | Ajoutez une entreprise, avec un numéro auquel vous faites déjà confiance. |
| Use details you already hold, never ones from an incoming message. | Use details you already have, never ones from an incoming message. | Utilisez les coordonnées que vous avez déjà, jamais celles d’un message reçu. | (unchanged) |

## Case

| English before | English after | French before | French after |
|---|---|---|---|
| Suggested automatically from the request text. | (removed) | Suggérées automatiquement d’après la demande. | (removed) |
| Complete each step and name who you spoke with to continue. | Finish every step and write who you spoke with. | Terminez chaque étape et indiquez à qui vous avez parlé pour continuer. | Terminez chaque étape et inscrivez à qui vous avez parlé. |
| This request was changed after it was sent. Don't approve it. Ask the sender to submit it again. | Don't approve it. Ask the sender to submit it again. | Cette demande a été modifiée après l’envoi. Ne l’approuvez pas. Demandez à l’expéditeur de la soumettre de nouveau. | Ne l’approuvez pas. Demandez à l’expéditeur de la soumettre de nouveau. |
| Your passkey approves exactly what is shown here. If anything changes afterwards, this approval no longer counts. | You are approving exactly what is shown here. Any later change cancels your approval. | Votre clé d’accès approuve exactement ce qui est affiché ici. Si quoi que ce soit change ensuite, cette approbation ne compte plus. | Vous approuvez exactement ce qui est affiché ici. Toute modification ultérieure annule votre approbation. |
| Suggested categories | Suggested automatically | Catégories suggérées | Suggestions automatiques |
| A different logistics approver must sign next. | A different logistics approver must approve next. | Un autre approbateur logistique doit signer ensuite. | Un autre approbateur de la logistique doit maintenant approuver. |
| Read this code to the other approver or the partner to confirm you're looking at the same request. | Compare it with the other approver or the partner by phone. | Lisez ce code à l’autre approbateur ou au partenaire pour confirmer qu’il s’agit de la même demande. | Comparez-le par téléphone avec l’autre approbateur ou le partenaire. |
| A different approver needs to approve it next. You'll get an alert when it's done. | Waiting for a different approver. | Un autre approbateur doit maintenant l’approuver. Vous recevrez une alerte une fois terminé. | En attente d’un autre approbateur. |
| The call record is locked because this request has an approval. | Locked. This request already has an approval. | Le compte rendu d’appel est verrouillé, car cette demande a déjà une approbation. | Verrouillé. Cette demande a déjà une approbation. |
| The request as logged | Request as logged | La demande telle que consignée | Demande telle que consignée |
| What the partner asked for, in the words of the person who logged it. | (removed) | Ce que le partenaire a demandé, dans les mots de la personne qui l’a consignée. | (removed) |

## Messages, documents and records

| English before | English after | French before | French after |
|---|---|---|---|
| Private to the people on this case. Messages are encrypted on your device, so SupplyChek can't read them. | Only people on this case can read these. | Réservé aux personnes de ce dossier. Les messages sont chiffrés sur votre appareil; SupplyChek ne peut pas les lire. | Seules les personnes de ce dossier peuvent lire ces messages. |
| This message can't be opened on this device. It was sent before you set up this device, or to a device you used before. | Can't open this message here. It was sent before this device was set up, or to another device. | Ce message ne peut pas être ouvert sur cet appareil. Il a été envoyé avant la configuration de cet appareil, ou vers un appareil utilisé auparavant. | Impossible d’ouvrir ce message ici. Il a été envoyé avant la configuration de cet appareil, ou vers un autre appareil. |
| This device | (removed) | Cet appareil | (removed) |
| Set up secure messaging again on this device? Messages sent before now won't open here. | Earlier messages won't open here anymore. | Reconfigurer la messagerie sécurisée sur cet appareil? Les messages envoyés avant maintenant ne s’ouvriront plus ici. | Les messages précédents ne s’ouvriront plus ici. |
| Each file is sealed when uploaded. If anyone changes it later, the download is blocked. | (removed) | Chaque fichier est scellé au téléversement. S’il est modifié par la suite, le téléchargement est bloqué. | (removed) |
| Every bill of lading, invoice and receipt in one place. Each file is checked for changes before it downloads. | (removed) | Tous les connaissements, factures et reçus au même endroit. Chaque fichier est vérifié avant son téléchargement. | (removed) |

## Team

| English before | English after | French before | French after |
|---|---|---|---|
| They sign in with this username and your organization, then create their passkey. | (removed) | Cette personne se connecte avec ce nom d’utilisateur et votre organisation, puis crée sa clé d’accès. | (removed) |
| No passkeys on file. They enroll from the sign-in screen. | No passkeys yet. Issue a code to set one up. | Aucune clé au dossier. Inscription depuis l’écran de connexion. | Aucune clé d’accès. Émettez un code pour en créer une. |
| Remove this passkey? They re-enroll from the sign-in screen. | Remove this passkey? It can't be used to sign in again. | Retirer cette clé ? Réinscription depuis l’écran de connexion. | Retirer cette clé d’accès? Elle ne permettra plus de se connecter. |
| Pick a suggestion or type your own. | (removed) | Choisissez une suggestion ou saisissez la vôtre. | (removed) |

## Driver

| English before | English after | French before | French after |
|---|---|---|---|
| Dispatch assigns loads to your username. Nothing is assigned yet. | (removed) | La répartition assigne les chargements à votre nom d’utilisateur. Rien n’est assigné pour l’instant. | (removed) |
| Stopped sharing position. | (removed) | Partage de position arrêté. | (removed) |
| Hand the paperwork to receiving. Nothing else is needed from you for this load. | Hand the paperwork to receiving. | Remettez les documents à la réception. Rien d’autre n’est requis pour ce chargement. | Remettez les documents à la réception. |
| Uses this phone's GPS. Keep this page open while you drive so logistics and the receiver can see where the load is. | Keep this page open while you drive. Logistics and the receiver can see where the load is. | Utilise le GPS de ce téléphone. Gardez cette page ouverte pendant le trajet pour que la logistique et le réceptionnaire voient où se trouve le chargement. | Gardez cette page ouverte pendant le trajet. La logistique et la réception voient où se trouve le chargement. |
| Rule: a 30-minute break after 8 hours of driving. | Take a 30-minute break after 8 hours of driving. | Règle : une pause de 30 minutes après 8 heures de conduite. | Prenez une pause de 30 minutes après 8 heures de conduite. |
| Each entry is timed automatically and can't be edited or back-dated. To fix a mistake, add a note; the original entry stays. | Entries can't be edited. To fix a mistake, add a note. | Chaque entrée est horodatée automatiquement et ne peut être ni modifiée ni antidatée. Pour corriger une erreur, ajoutez une note; l’entrée d’origine reste. | Les entrées ne peuvent pas être modifiées. Pour corriger une erreur, ajoutez une note. |
| Log verified, no entry altered | No entries altered | Registre vérifié, aucune entrée modifiée | Aucune entrée modifiée |
| Solid line: where the truck actually went. Dashed: the planned route. | Solid: actual route. Dashed: planned route. | Ligne pleine : le trajet réel du camion. Pointillés : l’itinéraire prévu. | Ligne pleine : trajet réel. Pointillés : itinéraire prévu. |

## Warehouse and receiver

| English before | English after | French before | French after |
|---|---|---|---|
| Proof of delivery only. | (removed) | Preuve de livraison uniquement. | (removed) |
| Loads on their way to you. A dock only changes after a change request is fully approved. | (removed) | Les chargements en route vers vous. Un quai ne change qu’après l’approbation complète d’une demande de changement. | (removed) |
| No inventory lots on file yet. | No inventory yet. | Aucun lot d’inventaire au dossier pour l’instant. | Aucun inventaire pour l’instant. |
| Photos are sealed when uploaded, so any later change would show. | (removed) | Les photos sont scellées au téléversement; toute modification ultérieure serait visible. | (removed) |

## Case: call checklist

| English before | English after | French before | French after |
|---|---|---|---|
| If they confirm a change, have them send updated details through your normal secure channel and require a second manager sign-off before saving. | If they confirm the change, get the new details through your usual secure channel. Have a second manager sign off before you save them. | Si le changement est confirmé, faites envoyer les nouvelles coordonnées par votre canal sécurisé habituel et exigez l’approbation d’un deuxième gestionnaire avant d’enregistrer. | Si le changement est confirmé, obtenez les nouvelles coordonnées par votre canal sécurisé habituel. Faites approuver par un deuxième gestionnaire avant de les enregistrer. |
| If access is needed, create it through your normal identity process with a second approver when policy requires. | If they need access, set it up the usual way, with a second approver if your policy requires one. | Si l’accès est nécessaire, créez-le par votre processus habituel de gestion des identités, avec un deuxième approbateur lorsque la politique l’exige. | Si l’accès est nécessaire, créez-le de la façon habituelle, avec un deuxième approbateur si votre politique l’exige. |
| If you must use a new carrier, complete your onboarding checklist and get dual approval. | If you must use a new carrier, finish your onboarding checklist and get two approvals. | Si vous devez utiliser un nouveau transporteur, remplissez votre liste de vérification d’intégration et obtenez une double approbation. | Si vous devez utiliser un nouveau transporteur, remplissez votre liste d’intégration et obtenez deux approbations. |
| Update your board only after verbal confirmation on your known line. | Update your board only after someone confirms on a number you know. | Ne mettez votre tableau à jour qu’après une confirmation verbale sur une ligne que vous connaissez. | Ne mettez votre tableau à jour qu’après une confirmation de vive voix à un numéro que vous connaissez. |
| If a correction is legitimate, have the partner reissue through your document portal or fax on file. | If the correction is legitimate, have the partner reissue it through your document portal or the fax number on file. | Si une correction est légitime, demandez au partenaire de produire un nouveau document par votre portail documentaire ou au numéro de télécopieur au dossier. | (unchanged) |

## Not-found, error and link previews

English only.

| Before | After |
|---|---|
| The page you requested does not exist. | (removed, repeats the heading) |
| Figure: No page at this address | (removed, repeats the heading) |
| SupplyChek hit an unexpected error. No approval was recorded by this page. Reload and try again, and call the number on file before acting on any request. | No approval was recorded by this page. Call the number on file before acting on any request. |
| Check payment and dock requests before the load moves. Canadian cold-chain verification with passkeys. | Check payment and dock requests before the load moves. |
| Check the request before the dock moves. | Check payment and dock requests before the load moves. |

## Load history

English only.

| Before | After |
|---|---|
| Updated scheduledDock, sealNumber | Changed dock, seal |

## Alerts

English only.

| Before | After |
|---|---|
| `` ${user.name} recorded the load going to ${toLabel}. Stop sharing your position for it. `` | `` ${user.name} handed it to ${toLabel}. Stop sharing your location. `` |
| `` ${user.name} recorded the load going to ${toLabel}. You are no longer the co-driver on it. `` | `` ${user.name} handed it to ${toLabel}. You're no longer the co-driver. `` |
| `` ${user.name} handed this load to ${newDriver?.name ?? "nobody yet"}${handoffNote ? ` at ${handoffNote}` : ""}. Stop sharing your position for it. `` | `` ${newDriver ? `${user.name} handed it to ${newDriver.name}` : `${user.name} took you off this load`}${handoffNote ? ` at ${handoffNote}` : ""}. Stop sharing your location. `` |
| `` ${user.name} is about 15 minutes from ${load.destination}${load.scheduledDock ? `, ${load.scheduledDock}` : ""}. `` | `` ${user.name} is heading to ${load.destination}${load.scheduledDock ? `, ${load.scheduledDock}` : ""}. `` |
| `` ${user.name} opened it. It needs two different logistics approvers. Nothing is approved yet. `` | `` ${user.name} logged it. Not approved yet: it needs two different logistics approvers. `` |
| `` ${user.name} opened it. It needs one logistics approver to approve. `` | `` ${user.name} logged it. Not approved yet: it needs one logistics approver. `` |
| `` ${user.name} approved it. A second person needs to approve the same request. `` | `` ${user.name} approved it. A different person must approve it next. `` |

## Errors: requests and partners

English only.

| Before | After |
|---|---|
| Only supplier or manager staff can view cases. | Only supplier or logistics staff can view cases. |
| Only a manager or admin can | Only logistics or an admin can |
| Only logistics or admin can approve. | Only logistics or an admin can approve. |
| Only supplier or logistics staff can open a verify case. | Only supplier or logistics staff can send a request. |
| The sealed note is limited to 5,000 characters. | Keep the request under 5,000 characters. |
| Pick a counterparty from the directory first. | Pick a partner first. |
| Pick a counterparty from the directory. | Pick a partner from the directory. |
| Contact not found in your org. | That partner is not in your directory. |
| Load not found in your org. | That load was not found. |
| This request needs a load before it can be approved. Open a new change request and pick the load. | This request has no load, so it can't be approved. Send a new one and pick the load. |
| This request type needs a load before it can be approved. | This request has no load, so it can't be approved. Send a new one and pick the load. |
| This approved request has no load fields to apply. | This request doesn't change anything on the load. |
| This case was revoked; its thread is read-only. | This case was revoked. You can't send new messages. |
| Bank on file needs institution, transit, and account as digits. | Enter the institution, transit and account as digits only. |
| Could not submit case | Could not send the request |
| Could not submit. | Could not send the request. |
| Could not add contact | Could not add the partner |
| Could not load scenarios | Could not load templates |
| Could not save scenario | Could not save the template |
| Could not delete scenario | Could not delete the template |

## Errors: sign-in, passkeys and team

English only.

| Before | After |
|---|---|
| Unauthorized | Sign in to continue. |
| Forbidden | You don't have access to this. |
| An enrollment code from your admin is required. | Enter the enrollment code from your admin. |
| Enrollment code already used or expired. | That code was already used or has expired. Ask your admin for a new one. |
| Could not pick an organization slug. Try a different name. | That name can't be used. Try a different one. |
| Challenge missing or malformed. | Could not create the passkey. Try again. |
| Registration could not be verified. | Could not create the passkey. Try again. |
| Registration failed. | Could not create the passkey. |
| Challenge expired or already used. | That passkey request expired. Try again. |
| Challenge mismatch. | That passkey request expired. Try again. |
| Passkey response is missing required fields. | Your passkey could not be verified. Try again. |
| Assertion could not be verified. | Your passkey could not be verified. Try again. |
| Unknown credential. | That passkey isn't registered here. |
| Sign-in failed. | Could not sign in. |
| Could not start passkey registration | Could not create the passkey |
| Passkey registration was not verified | Could not create the passkey |
| Could not start passkey sign-in | Could not sign in |
| Passkey sign-in was not verified | Could not sign in |
| Approval was not verified | Could not confirm the approval |
| Passkey was not completed. | Passkey not confirmed. |
| Only managers can see credentials. | Only logistics can see passkeys. |
| Only managers can revoke credentials. | Only logistics can remove passkeys. |
| Could not revoke credential | Could not remove the passkey |
| Only managers can issue enrollment codes. | Only logistics can issue enrollment codes. |

## Errors: loads, drivers and files

English only.

| Before | After |
|---|---|
| Only drivers and managers can read duty logs. | Only drivers and logistics can read duty logs. |
| Only drivers and managers can write to duty logs. | Only drivers and logistics can write to duty logs. |
| Only drivers and managers can post positions. | Only drivers and logistics can share a location. |
| Only a manager can change someone else's photo. | Only logistics can change someone else's photo. |
| Only managers can see the fleet. | Only logistics can see the fleet. |
| Only a manager can hand a load to another driver. | Only logistics can hand a load to another driver. |
| Your role cannot record custody transfers. | Your role can't hand off loads. |
| Only a driver can post load status events. | Only a driver can update a load's status. |
| Only a driver can post status. | Only a driver can update a load's status. |
| You cannot create loads with this role. | Your role can't create loads. |
| Could not append to the duty log. Try again. | Could not save to the duty log. Try again. |
| Could not update position | Could not share your location |
| Could not load shipments | Could not fetch loads |
| The stored file no longer matches the hash recorded at upload. It was not served. | This file was changed after it was uploaded, so the download was blocked. |
| The stored photo no longer matches its recorded hash. | This photo was changed after it was uploaded, so it was blocked. |
| Empty upload. | That file is empty. |
| Stored file was not found. | That file is missing. |
| Evidence storage credentials (S3_ACCESS_KEY / S3_SECRET_KEY) are not configured. | File storage isn't set up on this server. |
| Evidence storage is not configured. Set the S3_* variables for R2. | File storage isn't set up on this server. |

## Errors: messages

English only.

| Before | After |
|---|---|
| Only supplier or logistics staff can access messaging keys. | Only supplier or logistics staff can use messages. |
| Only supplier or logistics staff can publish messaging keys. | Only supplier or logistics staff can use messages. |
| No encryption keys for that user yet. | That person can't receive messages yet. |
| Peer has no encryption keys yet. | That person can't receive messages yet. |
| Peer device has no encryption keys. | That person can't receive messages yet. |
| Too many messaging devices registered for this account. | You've set up messaging on too many devices. |
| Could not publish encryption keys. | Could not set up messaging on this device. |
| Encryption produced no body. | Could not encrypt the message. |
| No local identity. | Messaging isn't set up on this device. |
