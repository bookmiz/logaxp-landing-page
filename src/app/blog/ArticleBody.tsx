import Markdown from "react-markdown";
import styles from "./article-body.module.css";

export function ArticleBody({body}:{body:string}) {
  return <article className={styles.prose}>
    <Markdown skipHtml disallowedElements={["iframe","script","style","form","input"]}
      components={{
        h1: ({children})=><h2>{children}</h2>,
        img: ({src,alt})=>typeof src==="string" && /^https:\/\/res\.cloudinary\.com\//i.test(src)
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={src} loading="lazy" alt={alt??""} /> : null,
        a: ({href,children})=><a href={href} rel="noopener noreferrer">{children}</a>
      }}>{body}</Markdown>
  </article>;
}