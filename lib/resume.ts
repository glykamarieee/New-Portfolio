/** What the resume is called once someone saves it. */
export const resumeName = (name: string) => `${name.trim().replace(/\s+/g, "-")}-Resume.pdf`;
