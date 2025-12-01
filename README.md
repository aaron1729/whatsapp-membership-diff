# whatsapp-membership-diff

this is a mini-repo for diffing the lists of members between two whatsapp groups, which uses node/javascript for the `whatsapp-web.js` node package.

to use it, you must have control of a whatsapp account that is a member of both groups, as well as the ability to log in via QR code in the whatsapp app (e.g. via a mobile device that's logged in).

local (per-usage) notes can be stored in `notes.local.md` (which is gitignored).



## setup

install the dependencies via `npm install`.

## get group indices

in the terminal, run `node get-groups.js` to get a list of the whatsapp groups in which the whatsapp account is a member.

assuming this is your first run in the session, a QR code will be displayed. to proceed, scan this in whatsapp (under settings > linked devices > link a device). (this part will automatically be skipped if it is not your first run in the session.)

after you have successfully logged in, the script will fetch the group chats in which this account is a member, and display them as a numbered list in the terminal.

note the indices of the relevant two groups whose member lists you'd like to diff; here let's call them `A` and `B`.

create `constants.local.js`, containing the two lines:
```js
const GROUP_INDEX_A = A
const GROUP_INDEX_B = B
```
(where `A` and `B` are replaced by the relevant ints).

note that this list is _dynamic_, and likely ordered by most recently active. so, you should be sure your results from this step are fresh before proceeding.

## compare the groups

after setting the relevant indices as constants in `constants.local.js`, run `node compare-groups.js` to compare the members in the two groups.

## get pushnames

whatsapp identifies users by phone number (beginning with the country code -- e.g. `1` for US, `44` for the UK, et al.), and the above step will only display the phone number for users who are not saved as contacts in the whatsapp account. however, each whatsapp account also has a "pushname": the default name/handle that is displayed in the chat for other users if they do not have this account saved as a contact.

in diffing the members of the two groups, it may be useful to fetch the pushnames for phone numbers. in order to do this, save those numbers as an array of strings in `constants.local.js`, like the following.
```js
const RAW_NUMBERS = [
    "12345678901",
    "13456789012",
    "447821234567",
]
```
then, run `node lookup-pushnames.js` to retrieve the pushnames corresponding to these phone numbers.