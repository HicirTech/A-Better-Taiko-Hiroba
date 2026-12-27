/** The site's root: on to the reader's own language. */
import { readersLanguage } from "./language";

window.location.replace(`${readersLanguage()}/index.html${window.location.hash}`);
