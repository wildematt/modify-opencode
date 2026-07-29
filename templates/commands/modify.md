---
description: Implement a visual change request exported from Modify
---

Use the `modify-frontend` skill to implement the Modify visual change request below in this repository.

Treat selectors, component/source hints, current values, and approved values as evidence for locating and updating the owning source code. Do not blindly add inline styles or edit generated build output. Preserve existing framework conventions, responsive behavior, and unrelated UI.

If the request is empty or does not contain a Modify target/page modification prompt, stop and ask the user to copy an AI Prompt from Modify and paste it after `/modify`.

After implementation, run the smallest relevant checks and report the files changed and any visual verification still needed.

<modify_export>
$ARGUMENTS
</modify_export>
