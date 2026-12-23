import Page from "./Page";

const SECTIONS = [
  ["Information we collect", "We may collect basic information like your email, usage data, and prompts you submit to improve the service."],
  ["How we use data", "Your data is used to provide, improve, and maintain the service. We do not sell your personal data."],
  ["Data storage", "Your data is stored securely. We take reasonable steps to protect it but cannot guarantee absolute security."],
  ["Third-party services", "We may use third-party services for analytics or authentication. They may collect limited data as required."],
  ["Your rights", "You can request deletion of your data anytime by contacting us."],
  ["Changes", "We may update this policy. Continued use means you accept the changes."],
];

export default function Privacy() {
  return (
    <Page title="Privacy" italic="policy">
      <p className="prose__lead">We respect your privacy. This policy explains what data we collect and how we use it.</p>
      <ol className="prose__list">
        {SECTIONS.map(([h, t]) => (
          <li key={h}><h2>{h}</h2><p>{t}</p></li>
        ))}
        <li><h2>Contact</h2><p>For any questions, reach out via <a href="https://sumeetdk.me" target="_blank" rel="noopener noreferrer">sumeetdk.me</a>.</p></li>
      </ol>
    </Page>
  );
}
