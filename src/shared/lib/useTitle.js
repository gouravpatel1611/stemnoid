import { useEffect } from "react";
export function useTitle(title) { useEffect(() => { document.title = title ? `${title} | STEMNOID` : "STEMNOID | Arduino projects and STEM learning"; }, [title]); }
