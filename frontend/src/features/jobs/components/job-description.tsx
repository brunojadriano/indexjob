import Markdown, { type Components } from "react-markdown";
import { parseExternalUrl } from "@/features/jobs/job-content";

// The job title is the h2 of the page, so the description starts at h3.
const components: Components = {
  h1: ({ children }) => <h3>{children}</h3>,
  h2: ({ children }) => <h3>{children}</h3>,
  h3: ({ children }) => <h3>{children}</h3>,
  a: ({ href, children }) => {
    const url = parseExternalUrl(href);
    if (!url) return <>{children}</>;

    return (
      <a href={url.href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  },
};

export function JobDescription({ markdown }: { markdown: string }) {
  return (
    <div className="flex flex-col gap-3 text-[0.9375rem] leading-6 wrap-anywhere [&_a]:underline [&_a]:underline-offset-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3:not(:first-child)]:mt-3 [&_h4]:font-semibold [&_li>ul]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown skipHtml disallowedElements={["img"]} components={components}>
        {markdown}
      </Markdown>
    </div>
  );
}
