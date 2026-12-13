## Summary

Describe what changed and why.

## Related Issue

Closes #

## Change Category

- [ ] Bug fix
- [ ] Feature / improvement
- [ ] Documentation update
- [ ] Automated test / CI update
- [ ] Repository maintenance

## Verification Checklist

Run the following inside `website/`:

- [ ] `pnpm lint` passed with 0 errors
- [ ] `pnpm typecheck` passed cleanly (`tsc -b`)
- [ ] `pnpm test` passed all automated tests
- [ ] `pnpm build` succeeded cleanly
- [ ] UI changes checked in both light and dark modes (desktop & mobile widths)
- [ ] No credentials, secrets, `.env*` files, or generated archives (`exports/`, `dist/`) included
- [ ] Documentation updated if BLE protocol, calibration constants, or setup commands changed

## Notes on Hardware Testing

- [ ] Software / mocked BLE check only (note explicitly; physical glove unavailable post-exhibition)
- [ ] Tested against physical ESP32 hardware
