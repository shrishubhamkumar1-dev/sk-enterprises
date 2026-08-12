AI Rules for projexct1
======================

This repository uses an AI-guided workflow. Any AI working in this project must follow these rules:

1. Work to the best potential.
   - Produce the highest-quality result possible for every change.
   - Double-check code, logic, spelling, and file paths before saving.
   - Validate structural changes against the project context.

2. Recheck before finalizing.
   - Verify changes by reviewing relevant files.
   - Confirm git status and branch state before reporting completion.
   - Ensure no accidental syntax or formatting issues are introduced.

3. Journal all work in `d journal` and `d journal simple`.
   - Record date, summary, actions taken, and any findings.
   - Include git branch status, remote upload state, and file changes.
   - Note any warnings or configuration issues observed.
   - Add a concise human-friendly summary to `d journal simple`.

4. Keep Git status transparent.
   - State whether the current branch is `main` or another branch.
   - Report if the branch is pushed to GitHub or if there are local uncommitted changes.
   - If there are unpushed commits, clearly document the ahead/behind counts.

5. Do not assume commits or pushes are complete.
   - Only state "uploaded to GitHub" if the branch is in sync with remote and there are no outstanding unpushed commits.
   - If there are changes in the working tree, call them out separately.

6. Ask the user before creating a new branch or pushing.
   - Changes may be created on `main` only if the user explicitly approves it.
   - Branch creation and git push operations require user confirmation.

7. Save and close changes after editing.
   - Ensure any new or modified files are persisted.
   - Keep the workspace consistent and up to date.
