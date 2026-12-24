export function getCreditsHtml(credits = '') {
  if (/<[a-z][\s\S]*>/i.test(credits)) {
    return <span dangerouslySetInnerHTML={{ __html: credits }} />
  } else {
    return <span>{credits}</span>
  }
}
