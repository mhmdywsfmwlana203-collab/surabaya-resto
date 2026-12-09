import { redirect } from "next/navigation";

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyo4AvGAW9tU9tU_5G88VQU8XtPiiU4Fqyi46NPPKEh4vN002VPfEfvcvF3dTpLnd_9/exec?page=admin";

export default function AdminPage() {
  redirect(APPS_SCRIPT_URL);
}
