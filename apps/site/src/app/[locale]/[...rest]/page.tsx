import { notFound } from "next/navigation";

/** Any address that no other page answers gets our not-found page in the visitor's language. */
export default function UnknownPage() {
  notFound();
}
