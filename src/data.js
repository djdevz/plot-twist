// src/data.js
export const GAME_DATA = [
  {
    id: 1,
    type: 'movie',
    plot: "A billionaire devotes his fortune to cosplay and beating up the mentally ill.",
    // Encrypted Title: "Batman"
    encryptedTitle: "U2FsdGVkX1892o9MDGBy3p6hk7Q1w2XoP39JfQ9ZCjs=", 
    // Hashes for: "batman", "the dark knight", "batman begins"
    // These match the SALT and KEY inside your App.jsx
    acceptedHash: [
      "567a1a6ea7460df28dcf3087db9bd07d98da5c38ec9fbad4592d70d4fd44887e",
      "567a1a6ea7460df28dcf3087db9bd07d98da5c38ec9fbad4592d70d4fd44887e",
      "a056fb3c42a70dc0fde6f2cf8e1dd0e159324a0f5e658611e219add397e963ea",
      "a056fb3c42a70dc0fde6f2cf8e1dd0e159324a0f5e658611e219add397e963ea",
      "a056fb3c42a70dc0fde6f2cf8e1dd0e159324a0f5e658611e219add397e963ea"
    ]
  }
];