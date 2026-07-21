# Submission Notes

## Summary

Briefly describe what you implemented.

- created inspection entity, controller, service and module.

## Assumptions

List any assumptions you made. For example: duration unit, status transition rules, or UI scope.

- Duration unit as minutes.
- In my mind duration is not needed because we can just create start and end dates and calculate the difference

## Trade-offs / Known Limitations

List what you deliberately left o1ut or simplified because of the time box.

- pagination of data
- implement migrations for better maintanability of the database
- More intuitive UI and cleaner separations of components.

## Security Notes

Briefly explain how role-based access and Inspector ownership checks are enforced.
- Only managers can create inspections it's being checked via the RolesGuard that is already implemented.
- Inspectors can only see and complete inspections that are assigned to them.

## AI Usage

State whether you used AI tools. If yes, briefly explain:

- Which tool(s) you used
- What you used them for
- How you reviewed or changed the generated output

- Cursor AI
- generate simple UI component to display, assign and complete inspections.
- I manually validated the generated pass via reading, and testing all functionalities works.
- Make sure that the code is within our standard.

## What I Would Improve With More Time

List the next improvements you would make.
- pagination
- database migrations
- custom validators
- much cleaner UI folder and component structure.
- Implement websocket for realtime data and UI updates. So the user does not need to refresh the page to get the latest data.

