/**
 * Answers describe what the portal does today. Keep them in step with the
 * application steps, upload rules and payment flow when those change.
 */
export const faq: Array<{ id: string; title: string; items: Array<{ q: string; a: string }> }> = [
  {
    id: "applications",
    title: "Postgraduate applications",
    items: [
      { q: "How do I apply?", a: "Create an account, then work through five steps: choose a programme, give your details, upload your documents, pay the application fee, and submit. The portal saves each step, so you can stop and come back." },
      { q: "What are the entry requirements?", a: "They differ by programme. Each programme page lists its own entry requirements and the documents to prepare." },
      { q: "Which documents do I upload?", a: "Six files: academic transcript, degree certificate, NYSC certificate, passport photograph, and letters from two referees. Each file can be up to 10 MB." },
      { q: "Can I change my application after I submit it?", a: "No. Check the review step carefully before you submit. If you notice a mistake afterwards, write to the Centre and give your application number." },
      { q: "How do I follow my application?", a: "Sign in and open your dashboard. It shows the step you are on, whether your payment has been confirmed, and the decision once it is made." },
      { q: "What happens if my application is not successful?", a: "Your dashboard shows the outcome and any note from the reviewers. You can then start a new application." },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    items: [
      { q: "How do I pay?", a: "By bank transfer. The payment step shows the amount, bank, account number and account name. Transfer the exact amount, then upload your receipt on the same page." },
      { q: "What kind of receipt can I upload?", a: "A PDF, JPG or PNG file of up to 10 MB. Make sure the date, amount and your name can be read." },
      { q: "When is my payment confirmed?", a: "Staff check each receipt against the bank record. You get an email when it is approved, and your dashboard changes at the same time." },
      { q: "My receipt was not accepted. What now?", a: "The payment page shows the reason. Correct the problem and upload the receipt again." },
      { q: "Is the application fee the same as tuition?", a: "No. The application fee only covers the handling of your application." },
    ],
  },
  {
    id: "training",
    title: "Training courses",
    items: [
      { q: "How do I register for a course?", a: "Open the course page and choose Register. You give your details, then make a bank transfer and upload the receipt if the course has a fee." },
      { q: "Is training online or in person?", a: "Each course page says whether it is physical, online or a mix, and gives the venue." },
      { q: "Can I register for more than one course?", a: "Yes. Each registration and payment is handled separately, and all of them appear on your training dashboard." },
      { q: "Where do I find materials and my certificate?", a: "In your training account. Materials appear once your place is confirmed, and your certificate appears when it has been issued." },
    ],
  },
  {
    id: "elearning",
    title: "E-learning",
    items: [
      { q: "How do I start a course?", a: "Open the course page and choose Enrol. A free course opens at once. A paid course opens when your bank transfer has been confirmed." },
      { q: "What mark do I need to pass a quiz?", a: "Each quiz has its own pass mark, shown when you open it. You can take a quiz again if you do not pass." },
      { q: "How do I get my certificate?", a: "Finish every module and pass every quiz. If the course offers a certificate, it is then issued to your account with its own number." },
      { q: "How can someone check my certificate?", a: "They can enter its number on the Verify a certificate page. No account is needed." },
    ],
  },
  {
    id: "account",
    title: "Your account",
    items: [
      { q: "I did not get the confirmation email.", a: "Look in your spam folder first. Then try to sign in: the portal takes you to the page where you can ask for a new code." },
      { q: "I forgot my password.", a: "Choose Forgot your password on the sign-in page. The link we email you can be used once." },
      { q: "Do I need a separate account for training and e-learning?", a: "No. One account covers applications, training and online courses." },
      { q: "Can I change my email address?", a: "Not in the portal. Write to the Centre from your registered address, or explain why you can no longer use it." },
    ],
  },
];
