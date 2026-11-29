/** The landing page questions. Shared by the accordion and the page's structured data, so the two never drift apart. */
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Can I build anything?",
    answer:
      "Yes. Every hackathon is open innovation, with no shared problem statement. Five AI judges score product, engineering, business, design and originality. Organizers can change the criteria and weights.",
  },
  {
    question: "Does Quorum run my code?",
    answer:
      "No. Quorum makes a shallow clone with git hooks and LFS turned off, reads the files as text and never executes them. Agents only read files and quote line numbers.",
  },
  {
    question: "What if my demo claims something the code doesn’t do?",
    answer:
      "The fact-check marks that claim unsupported. When an agent cites lines to back a claim, Quorum looks them up in the clone. If the lines don’t exist, the claim is downgraded, and judges give no credit for unsupported claims.",
  },
  {
    question: "Why must my demo video be public on YouTube?",
    answer:
      "Gemini watches the video from its YouTube link, and it can only open public videos. Unlisted and private videos can’t be reviewed.",
  },
  {
    question: "How does the arena pick a winner?",
    answer:
      "Quorum pairs projects with similar judge profiles. Signed-in people get one vote per match, and nobody can vote in a match their own project is in. Judge scores stay hidden until voting closes. The result then blends judges and votes, 70/30 by default.",
  },
  {
    question: "Can I run a hackathon with my team?",
    answer:
      "Yes. Create an organizer account, create the hackathon and add co-organizers by email. They can manage it once they sign in with an organizer account on that email. Each account has one role, so use a separate email to take part as a participant.",
  },
];
