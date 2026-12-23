import { Link } from "react-router-dom";
import Page from "./Page";

export default function About() {
  return (
    <Page title="About" italic="RefractAI.">
      <p className="prose__lead">RefractAI helps you turn basic prompts into clear, powerful outputs.</p>
      <p>No more guessing, tweaking, or wasting time. You get better results faster.</p>
      <p>Built for creators, developers, and anyone using AI daily.</p>
      <p className="prose__sign">Simple. Fast. Effective.</p>
      <Link to="/dashboard" className="ghost">Refine a prompt</Link>
    </Page>
  );
}
