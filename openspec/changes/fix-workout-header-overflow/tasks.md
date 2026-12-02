## 1. Layout

- [x] 1.1 Header items shrink: `min-width: 0` and ellipsis on the day picker and the summary day title; the clock block does not shrink (design O1)
- [x] 1.2 Clip horizontal overflow on the app frame without breaking the sticky header (design O2)

## 2. Verification

- [x] 2.1 Browser check at 390 px with the long-name plan: page width equals the screen width and the clock is fully visible on every day and on the summary; a very long exercise name wraps (design O3)
- [x] 2.2 Tests, typecheck and build pass
- [ ] 2.3 iPhone Safari: the clock is fully visible, the page cannot be dragged sideways, the sticky header still sticks, and how the picker shortens long names is noted
