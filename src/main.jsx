import React from "react";
import { createRoot } from "react-dom/client";
import FamilySupportForumRegistration from "../family_support_forum_registration.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <FamilySupportForumRegistration />
  </React.StrictMode>,
);
