import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export default function HydratedForm(props) {
  // The form is now visible before React attaches the submit handler.
  // Prevent a native GET from putting contact details in the page URL.
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  return <form {...props} method="post" inert={!ready} />;
}
