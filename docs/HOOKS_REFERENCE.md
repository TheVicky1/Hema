# Hooks & Utilities Reference

This page documents HEMA's internal React primitives that contributors can reuse:

- [`useDonors()`](#usedonors) - custom hook for donor data ([`src/context/useDonors.js`](../src/context/useDonors.js))
- [`addToast()`](#addtoast) - toast notification event bus ([`src/utils/toast.js`](../src/utils/toast.js))

---

## `useDonors()`

**File:** [`src/context/useDonors.js`](../src/context/useDonors.js)
**Provider:** `DonorProvider` in [`src/context/DonorContext.jsx`](../src/context/DonorContext.jsx)

### Signature

```js
useDonors(): { donors, loading, requestDonor }
```

### Return value

| Property       | Type                   | Description |
| -------------- | ---------------------- | ----------- |
| `donors`       | `Array<Donor>`         | Donor list loaded by `DonorProvider`. Empty array until loaded. |
| `loading`      | `boolean`              | `true` while donors are being fetched; `false` once loaded or on failure. |
| `requestDonor` | `(id: number) => void` | Marks the donor with the given `id` as `requested: true` and shows a `"success"` toast. If `id` does not match any donor, no donor state is modified, but the success toast is still shown. |

Each `Donor` object has the shape:

| Field           | Type      |
| --------------- | --------- |
| `id`            | `number`  |
| `name`          | `string`  |
| `email`         | `string`  |
| `city`          | `string`  |
| `phone`         | `string`  |
| `company`       | `string`  |
| `bloodGroup`    | `string` (`"A+"`, `"A-"`, `"B+"`, `"B-"`, `"AB+"`, `"AB-"`, `"O+"`, `"O-"`) |
| `available`     | `boolean` |
| `requested`     | `boolean` |
| `donationCount` | `number`  |
| `lastDonated`   | `string`  (e.g. `"3 months ago"`) |

### Errors

`useDonors()` must be called inside a component rendered within `<DonorProvider>`. Otherwise it throws:

```
Error: useDonors must be used within DonorProvider
```

### Example

```jsx
import { useDonors } from "../context/useDonors";

export default function AvailableDonors() {
  const { donors, loading, requestDonor } = useDonors();

  if (loading) return <p>Loading donors…</p>;

  return (
    <ul>
      {donors
        .filter((d) => d.available)
        .map((d) => (
          <li key={d.id}>
            {d.name} ({d.bloodGroup}) — {d.city}
            <button onClick={() => requestDonor(d.id)} disabled={d.requested}>
              {d.requested ? "Requested" : "Request"}
            </button>
          </li>
        ))}
    </ul>
  );
}
```

Wrap your tree with the provider:

```jsx
import { DonorProvider } from "./context/DonorContext";
import AvailableDonors from "./AvailableDonors";
import ToastContainer from "./components/ToastContainer";

export default function App() {
  return (
    <DonorProvider>
      <AvailableDonors />
      <ToastContainer />
    </DonorProvider>
  );
}
```

---

## `addToast()`

**File:** [`src/utils/toast.js`](../src/utils/toast.js)
**Renderer:** [`src/components/ToastContainer.jsx`](../src/components/ToastContainer.jsx)

### Signature

```js
addToast({ type, title, message, duration }): void
```

### Parameters

| Option     | Type                                  | Default  | Description |
| ---------- | ------------------------------------- | -------- | ----------- |
| `type`     | `"success"` \| `"info"` \| `"error"`  | `"info"` | Controls the icon/style. Unknown types fall back to the info icon. |
| `title`    | `string`                              | -        | Optional bold heading. |
| `message`  | `string`                              | -        | Optional body text. |
| `duration` | `number` (ms)                         | `4200`   | Time before the toast auto-dismisses. |

### Behaviour

- Toasts auto-dismiss after `duration` milliseconds (default **4200 ms**, from `options.duration ?? 4200` in `ToastContainer.jsx`). Users can also dismiss them manually with the close button.
- `addToast()` is a no-op unless a `<ToastContainer />` is mounted: the container registers its handler via `setToastHandler()` on mount and clears it on unmount.

### Example

```jsx
import { addToast } from "../utils/toast";

export default function SaveButton() {
  const handleClick = () => {
    addToast({
      type: "success",
      title: "Saved",
      message: "Your profile was updated.",
      duration: 3000,
    });
  };

  return <button onClick={handleClick}>Save</button>;
}
```

Make sure `ToastContainer` is mounted once near the root of the app:

```jsx
import ToastContainer from "./components/ToastContainer";
import SaveButton from "./SaveButton";

export default function App() {
  return (
    <>
      <SaveButton />
      <ToastContainer />
    </>
  );
}
```

In both `App` snippets, `AvailableDonors` and `SaveButton` are the example components defined above.
