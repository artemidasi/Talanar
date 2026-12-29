import type { TranslationSchema } from "../i18n.types";

export const en = {
  common: {
    brand: "Talanar",
  },
  nav: {
    label: "Main navigation",
    about: "About the project",
    adventures: "Adventures",
    account: "Personal account",
    home: "About the project",
    masterSession: "For masters",
    playerCharacter: "For players",
  },
  language: {
    label: "Site language",
    ru: "Russian",
    en: "English",
  },
  audience: {
    label: "Site version",
    individual: "Individuals",
    legal: "Legal entities",
  },
  auth: {
    fields: {
      login: {
        label: "Login",
        placeholder: "For example, master",
      },

      email: {
        label: "Email",
        placeholder: "For example, master@example.com",
      },

      password: {
        label: "Password",
        placeholder: "Enter your password",
        show: "Show password",
        hide: "Hide password",
      },

      confirmPassword: {
        label: "Confirm password",
        placeholder: "Repeat your password",
      },
    },
    login: {
      eyebrow: "Sign in",
      title: "Sign in to your account",
      lead: "Sign in to create sessions and characters.",
      submit: "Sign in",
      noAccount: "No account?",
      registerLink: "Register",
    },
    register: {
      eyebrow: "Registration",
      title: "Create an account",
      lead: "Choose a login, enter an email and a password. An account is needed to work with sessions and characters.",
      submit: "Register",
      haveAccount: "Already have an account?",
      loginLink: "Sign in",
    },
    actions: {
      login: "Sign in",
      register: "Register",
      logout: "Sign out",
    },
    errors: {
      loginRequired: "Enter a login.",
      loginLength: "Login must be from 3 to 32 characters long.",
      loginFormat:
        "Login can contain only Latin letters, digits, and underscore.",

      emailRequired: "Enter an email.",
      emailLength: "Email must be at most 254 characters long.",
      emailInvalid: "Enter an email in the name@example.com format.",
      emailAlreadyExists: "A user with this email already exists.",

      passwordRequired: "Enter a password.",
      passwordLength: "Password must be from 6 to 64 characters long.",
      confirmRequired: "Repeat the password.",
      confirmMismatch: "Passwords do not match.",

      invalidCredentials: "Invalid login or password.",
      loginAlreadyExists: "A user with this login already exists.",
      unauthorized: "You need to sign in.",
      validationError: "Check that the fields are filled in correctly.",
      networkError: "Could not reach the server. Try again.",
      unknownError: "Something went wrong. Try again.",
    },
  },
  home: {
    hero: {
      eyebrow: "D&D · Fantasy world of Talanar",
      title: "Tabletop role-playing games in the world of Talanar",
      lead: "Talanar is a fictional fantasy world for tabletop role-playing games in the Dungeons & Dragons system. Here masters prepare sessions, and players create characters for future stories.",
      primaryCta: "Create a session",
      secondaryCta: "Create a character",
      panelLabel: "World at a glance",
      panelMark: "D&D · Talanar",
      panelTitle: "World of Talanar",
      panelText: "A fantasy setting with its own history, regions, and rules.",
      panelTagAdventures: "Adventures",
      panelTagCampaigns: "Campaigns",
      panelTagCharacters: "Characters",
    },
    quickNav: {
      label: "Page sections",
      about: "About the project",
      formats: "Game formats",
      start: "Start a game",
      master: "About the master",
    },
    about: {
      title: "About the project",
      lead: "The project brings together the world of Talanar and the games that take place in it. Masters prepare one-shot adventures and full campaigns, and players create characters.",
      features: {
        world: {
          title: "World",
          text: "A fantasy setting with its own history, regions, and rules.",
        },
        games: {
          title: "Games",
          text: "Tabletop D&D sessions for friends, families, and small groups.",
        },
        sessions: {
          title: "Sessions",
          text: "One-shot adventures and full campaigns for different groups.",
        },
      },
    },
    formats: {
      title: "Game formats",
      lead: "You can start with your first game or book a private session for your group. The master will help choose the story and format.",
      items: {
        private: {
          title: "Private games",
          text: "Private sessions for friends, families, or small groups: the story, format, and length are tailored to the players.",
        },
        intro: {
          title: "Introduction to D&D",
          text: "Games for beginners: the master explains the rules and helps everyone join the story from the first turn.",
        },
      },
    },
    start: {
      title: "Start a game",
      lead: "Choose your role: the master creates a session, and the player creates a character. These are the first steps before the game begins.",
      master: {
        title: "For masters",
        text: "Choose a one-shot adventure or a full campaign and fill in the basic details.",
        cta: "Create a session",
      },
      player: {
        title: "For players",
        text: "Create a character: enter a name, race, class, and a short backstory.",
        cta: "Create a character",
      },
    },
    master: {
      title: "About the master",
      lead: "The games are run by the master of Talanar. He creates stories, prepares characters, and runs sessions so that both beginners and experienced players can join in.",
      points: {
        story: {
          title: "Stories and world",
          text: "The master prepares stories and characters based on the world of Talanar.",
        },
        experience: {
          title: "For any experience",
          text: "Both beginners and experienced players can join the game.",
        },
      },
    },
    cta: {
      title: "Ready to start a game?",
      text: "Create a session as a master or a character as a player — start with what suits you best.",
      master: "Create a session",
      player: "Create a character",
    },
  },
  main: {
    eyebrow: "Talanar portal",
    title: "News and sections",
    lead: "News of the world of Talanar and quick links to the main sections of the site.",
    start: "Start a game",
    feed: {
      title: "News",
      soon: "Soon",
      placeholderTitle: "The first news item will appear here",
      placeholderText:
        "This block is ready for news about the world, games, and sessions. Stay tuned for updates.",
      topics: {
        world: "World",
        games: "Games",
        sessions: "Sessions",
      },
    },
    links: {
      title: "Main sections",
      about: "About the project",
      aboutText: "The world of Talanar, game formats, and the master.",
      master: "For masters",
      masterText: "Create a session: game format and basic details.",
      player: "For players",
      playerText: "Create a character for future adventures.",
      auth: "Sign in and register",
      authText:
        "Personal account: sign in or create an account to work with sessions and characters.",
    },
  },
  account: {
    title: "Personal account",
    leadAuth: "Hello, {{login}}. Here you can create a session or a character.",
    leadGuest: "Sign in or register to create sessions and characters.",
    auth: {
      label: "Sign in or register",
      loginTab: "Sign in",
      registerTab: "Register",
    },
    header: {
      label: "Personal account: {{login}}",
    },
    nav: {
      label: "Personal account sections",
    },
    sections: {
      settings: "Account settings",
      adventures: "My adventures",
      characters: "Characters",
      games: "My games",
    },
    settings: {
      title: "Account settings",
      lead: "Account details and sign-in control.",
      login: "Login",
      email: "Email",
      registeredAt: "Registration date",
      edit: "Edit details",
      editHint: "Editing account details will be available later.",
      logout: "Sign out",
    },
    myAdventures: {
      title: "My adventures",
      lead: "Create a new adventure or campaign and return to the games you have already created.",
      edit: "Edit",
      delete: "Delete",
      open: "Open session page",
      create: "Create",
      createdTitle: "Created games",
      empty:
        "You have not created any games yet. Click “Create” to create the first one.",
      loading: "Loading created games...",
      format: "Format",
      players: "Players",
      plannedSessions: "Sessions",
      startDate: "Start",
      endDate: "End",
    },
    myGames: {
      title: "My games",
      lead: "Games you take part in and ways to join new adventures.",
      currentTitle: "Current adventures",
      currentEmpty: "Active games will appear here when you start playing.",
      joinGame: "Join a game",
    },
    characters: {
      title: "Characters",
      lead: "Create characters for future adventures and come back to them here.",
      listTitle: "My characters",
      create: "Create a character",
      empty:
        "You have not created any characters yet. Click “Create a character” to create the first one.",
      race: "Race",
      characterClass: "Class",
      createdAt: "Created",
      modalTitle: "New character",
      close: "Close",
    },
    legalNotice:
      "Sections for masters and players are available in the individual version.",
  },
  adventures: {
    tabs: {
      label: "Game status",
      ongoing: "Ongoing",
      recruiting: "Not started yet",
      finished: "Finished",
    },
    loading: "Loading adventures...",
    loadError: "Could not load adventures. Try again.",
    empty: "No public adventures yet.",
    emptyStatus: "No games with this status yet.",
    format: "Format",
    startDate: "Start",
    endDate: "End",
    edit: "Edit",
    delete: "Delete",
    open: "Open session page",
  },
  sessionPage: {
    back: "Back to adventures",
    loading: "Loading session...",
    detailsTitle: "About the session",
    format: "Format",
    status: "Status",
    startDate: "Start date",
    endDate: "End date",
    endDateUnset: "No end date",
    maxPlayers: "Players",
    plannedSessions: "Sessions",
    descriptionTitle: "Description",
    descriptionEmpty: "No description yet.",
    playersTitle: "Players",
    playersCount: "{{count}} of {{max}}",
    playersEmpty: "Nobody has been added to this session yet.",
    playersLimitReached: "The player limit is reached.",
    addPlayerTitle: "Add a player",
    addPlayerHint: "Enter the login of a registered user.",
    addPlayerLabel: "Player login",
    addPlayerSubmit: "Add",
    addPlayerPending: "Adding...",
    joinedAt: "Joined",
    upcomingTitle: "Room for new sections",
    upcomingText:
      "Materials, schedule, and master notes will appear here later.",
    edit: "Edit",
    delete: "Delete",
  },
  notifications: {
    session: {
      created: "Session created.",
      updated: "Changes saved.",
      deleted: "Session deleted.",
      playerAdded: "Player added to the session.",
    },
    auth: {
      loggedIn: "You are signed in.",
      registered: "Account created.",
      loggedOut: "You are signed out.",
    },
    character: {
      created: "Character created.",
    },
  },
  legal: {
    eyebrow: "Legal entities",
    title: "The legal entity version is coming soon",
    text: "Separate materials and formats for companies are still in progress. For now, you can return to the individual version.",
    back: "Back to the individual version",
  },
  masterSession: {
    eyebrow: "For masters",
    title: "Create a session",
    lead: "Choose the game format and fill in the basic details. This is the first step in preparing a session.",
    formatLabel: "Game format",
    formats: {
      oneShot: {
        title: "One-shot",
        text: "A complete story for a single session.",
      },
      campaign: {
        title: "Campaign",
        text: "A long story with multiple sessions and plot development.",
      },
    },
    fields: {
      title: {
        label: "Title",
        placeholder: "For example, Shadows of the Old City",
      },
      description: {
        label: "Description",
        placeholder: "What is the adventure or campaign about?",
      },
      startDate: {
        label: "Start date",
      },
      endDate: {
        label: "End date",
      },
      maxPlayers: {
        label: "Number of players",
      },
      plannedSessions: {
        label: "Number of sessions",
      },
    },
    hints: {
      plannedSessions: "How many sessions the campaign is planned for.",
      plannedSessionsOneShot: "A one-shot always has one session.",
      plannedSessionsUnavailable: "Available only for a campaign.",
      endDate: "Optional. If empty, the game has no end date.",
    },
    errors: {
      formatRequired: "Choose a game format.",
      titleRequired: "Enter a title.",
      titleMinLength: "The title must be at least 2 characters long.",
      titleMaxLength: "The title must be no longer than 80 characters.",
      descriptionInvalid: "The description must be text.",
      descriptionMaxLength:
        "The description must be no longer than 600 characters.",
      endDateBeforeStart: "The end date cannot be earlier than the start date.",
      endDateInvalid: "Enter a valid end date.",
      startDateInvalid: "Enter a valid start date.",
      startDateRequired: "Enter a start date.",
      maxPlayersInvalid:
        "Number of players must be a whole number greater than 0.",
      plannedSessionsInvalid:
        "Number of sessions must be a whole number greater than 0.",
      plannedSessionsNotAllowed:
        "A one-shot adventure does not have a number of sessions.",
      plannedSessionsRequired:
        "Enter the number of sessions for a full campaign.",
      playerAlreadyJoined: "This player is already in the session.",
      playerIsMaster: "The master cannot add themselves as a player.",
      playerLoginMaxLength: "The login must be no longer than 32 characters.",
      playerLoginRequired: "Enter the player login.",
      playerNotFound: "No user with this login was found.",
      playersLimitReached: "The player limit for the session is reached.",
      notFound: "Session not found.",
      validationError: "Check that the fields are filled in correctly.",
      unauthorized: "You need to sign in.",
      networkError: "Could not reach the server. Try again.",
      unknownError: "Could not save the session. Try again.",
    },
    submit: "Create a session",
    updateSubmit: "Save changes",
    cancel: "Cancel",
    modal: {
      createTitle: "New adventure",
      editTitle: "Edit session",
      close: "Close",
    },
    deleteDialog: {
      title: "Delete the session?",
      text: "The session “{{title}}” and its players will be deleted. This action cannot be undone.",
      confirm: "Delete",
      cancel: "Cancel",
    },
  },
  playerCharacter: {
    eyebrow: "For players",
    title: "Create a character",
    lead: "Fill in the basic details of your character. You can refine them before the game begins.",
    fields: {
      name: {
        label: "Character name",
        placeholder: "For example, Lira Windborn",
      },
      race: {
        label: "Race",
      },
      characterClass: {
        label: "Class",
      },
      backstory: {
        label: "Backstory",
        placeholder: "Briefly about the character, their goals and personality",
      },
    },
    races: {
      human: "Human",
      elf: "Elf",
      dwarf: "Dwarf",
      halfling: "Halfling",
      tiefling: "Tiefling",
      orc: "Half-orc",
      gnome: "Gnome",
      other: "Other",
    },
    classes: {
      warrior: "Fighter",
      mage: "Wizard",
      rogue: "Rogue",
      cleric: "Cleric",
      ranger: "Ranger",
      bard: "Bard",
      paladin: "Paladin",
      barbarian: "Barbarian",
      other: "Other",
    },
    errors: {
      nameRequired: "Enter the character name.",
      nameMinLength: "The name must be at least 2 characters long.",
      nameMaxLength: "The name must be no longer than 60 characters.",
      raceRequired: "Choose a race.",
      characterClassRequired: "Choose a class.",
      backstoryMaxLength:
        "The backstory must be no longer than 600 characters.",
    },
    submit: "Create a character",
    success: {
      eyebrow: "Character created",
      title: "Character is ready",
      race: "Race",
      characterClass: "Class",
      backstory: "Backstory",
      backstoryEmpty: "Not specified",
      createAnother: "Create another",
    },
  },
  footer: {
    note: "A fantasy world for tabletop D&D role-playing games.",
    groups: {
      navigation: "Navigation",
      project: "Project",
      connection: "Contact",
    },
    links: {
      home: "About the project",
      masterSession: "For masters",
      playerCharacter: "For players",
      aboutMaster: "About the master",
      sessions: "Sessions",
      start: "Start a game",
      contacts: "Contacts",
      book: "Book a game",
    },
    social: {
      title: "Social media",
      vk: "VKontakte",
      youtube: "YouTube",
    },
    copyright: "© {{year}} Talanar",
  },
} satisfies TranslationSchema;
