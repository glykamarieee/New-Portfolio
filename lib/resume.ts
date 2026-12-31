/** What the resume is called once someone saves it. */
export const resumeName = (name: string) => `${name.trim().replace(/\s+/g, "-")}-Resume.pdf`;

/**
 * The pages as pictures, for phones: many phone browsers cannot run a PDF reader.
 * The code in the name is the start of the PDF's SHA-256, so a test fails when
 * the PDF changes and the pictures do not.
 */
export const resumePages = [1, 2].map((n) => `/media/resume-23fc4a51-${n}.webp`);
export const PAGE = { width: 1700, height: 2406 };
