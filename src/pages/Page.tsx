import type { ReactNode } from "react";
import Footer from "../components/Footer";
import Nav from "../components/Nav";

export default function Page({ title, italic, children }: { title: string; italic: string; children: ReactNode }) {
  return (
    <div className="landing">
      <Nav />
      <header className="page-hero">
        <h1>{title} <em>{italic}</em></h1>
      </header>
      <main className="prose">{children}</main>
      <Footer />
    </div>
  );
}
