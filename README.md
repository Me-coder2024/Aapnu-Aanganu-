# Aapnu Aanganu

Gujarati restaurant site with menus and group bookings.

A group booking and a menu change follow different paths. Guests use the public booking page. Staff edit records through the protected admin area, where a separate session endpoint handles access.

## Repository guide

- [page.tsx](./app/group-booking/page.tsx)
- [route.ts](./app/api/admin/session/route.ts)
- [AdminEditor.tsx](./components/AdminEditor.tsx)

Verify that a signed-out request cannot modify a menu item and that a booking still reaches staff.

[Earlier documentation at the reviewed revision](https://github.com/Me-coder2024/Aapnu-Aanganu-/blob/bf1898ad449e6aa6c3d45922733b7bd482cb5992/README.md)
