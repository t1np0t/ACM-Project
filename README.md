[Link to Project](https://acm-project-rose.vercel.app/dashboard)

This project builds into a web app that can be used to search and save books utilizing the Google Books, Open Library, and AniList APIs.

<img width="1898" height="719" alt="image" src="https://github.com/user-attachments/assets/8874eba9-b804-4911-9b30-5b2082812327" />

## Getting Started

Begin by cloning the repository to your local machine.

```bash
git clone https://github.com/t1np0t/ACM-Project.git
```

Then, navigate to the project and install the dependencies.

```bash
npm install
```

An .env file is needed to ensure that the project works properly. The `.env.example.` file can be copied and renamed to `.env.local`

## Environmental Variables

This project uses Firebase for the login and database, and the Google Books API to fetch results from Google Books. The keys for Firebase can be made at `https://console.firebase.google.com/`, and `https://console.cloud.google.com` for the Google Books API.

To start the development server, run `npm run dev`
