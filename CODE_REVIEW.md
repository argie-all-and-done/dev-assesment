# Code Review Exercise

Spend no more than 10 minutes reviewing `backend/src/legacy/legacy.ts`.

You do not need to fix the code. Add brief notes below describing issues you noticed and what you would improve.

## Notes
- use custom transform interceptor so we don't need to manually type the return json.
- use nestjs Exceptions
- do not use magic strings on the if condition, use the enums.
- use JWT auth to get the current user context from the request and not from the dto.

