import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      settings: "Settings",
      profile: "Profile",
      email: "Email",
      verifyEmail: "Verify Email",
      enterOtp: "Enter OTP",
      verify: "Verify",
      sendOtp: "Send OTP",
      verified: "Verified",
      notVerified: "Not Verified",
      language: "Language",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      ghostMode: "Ghost Mode",
      ghostModeDesc: "Hide online status and last seen",
      hideFromSearch: "Hide from Search",
      hideFromSearchDesc: "Others cannot find you via search",
      logout: "Logout",
      save: "Save",
      searchUsers: "Search users...",
      writeMessage: "Write a message...",
      online: "Online",
      lastSeen: "Last seen",
      recently: "recently",
      noMessages: "No messages yet",
      selectChat: "Select a chat to start messaging",
      edit: "Edit",
    }
  },
  uz: {
    translation: {
      settings: "Sozlamalar",
      profile: "Profil",
      email: "Pochta",
      verifyEmail: "Pochtani tasdiqlash",
      enterOtp: "OTP kiriting",
      verify: "Tasdiqlash",
      sendOtp: "OTP yuborish",
      verified: "Tasdiqlangan",
      notVerified: "Tasdiqlanmagan",
      language: "Til",
      theme: "Mavzu",
      light: "Yorug'",
      dark: "Qorong'i",
      ghostMode: "Sharpa rejimi",
      ghostModeDesc: "Onlayn holatni va oxirgi marta ko'rilganni yashirish",
      hideFromSearch: "Qidiruvdan yashirinish",
      hideFromSearchDesc: "Boshqalar qidiruv orqali sizni topa olmaydi",
      logout: "Chiqish",
      save: "Saqlash",
      searchUsers: "Foydalanuvchilarni qidirish...",
      writeMessage: "Xabar yozing...",
      online: "Onlayn",
      lastSeen: "Oxirgi marta",
      recently: "yaqinda",
      noMessages: "Hali xabarlar yo'q",
      selectChat: "Xabar yozish uchun chatni tanlang",
      edit: "Tahrirlash",
    }
  },
  ru: {
    translation: {
      settings: "Настройки",
      profile: "Профиль",
      email: "Эл. почта",
      verifyEmail: "Подтвердить почту",
      enterOtp: "Введите OTP",
      verify: "Подтвердить",
      sendOtp: "Отправить OTP",
      verified: "Подтверждено",
      notVerified: "Не подтверждено",
      language: "Язык",
      theme: "Тема",
      light: "Светлая",
      dark: "Темная",
      ghostMode: "Режим невидимки",
      ghostModeDesc: "Скрыть статус в сети и время последнего посещения",
      hideFromSearch: "Скрыть из поиска",
      hideFromSearchDesc: "Другие не смогут найти вас через поиск",
      logout: "Выйти",
      save: "Сохранить",
      searchUsers: "Поиск пользователей...",
      writeMessage: "Написать сообщение...",
      online: "В сети",
      lastSeen: "Был(а)",
      recently: "недавно",
      noMessages: "Пока нет сообщений",
      selectChat: "Выберите чат, чтобы начать общение",
      edit: "Изменить",
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'uz',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
