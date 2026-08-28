"use client";

import React, { useState, useEffect } from "react";
import { LoginPage } from "../components/LoginPage";
import { AdminPortalView } from "../components/AdminPortalView";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { ChatArea } from "../components/ChatArea";
import { ChatInput } from "../components/ChatInput";
import { SourceInspector } from "../components/SourceInspector";
import { LiveVoiceModal } from "../components/LiveVoiceModal";
import { EmergencyProtocolModal } from "../components/EmergencyProtocolModal";
import { PatientFilesModal } from "../components/PatientFilesModal";
import { ProtocolBuilderModal } from "../components/ProtocolBuilderModal";
import { ExportSessionModal } from "../components/ExportSessionModal";
import { SettingsModal } from "../components/SettingsModal";
import { AuthModal } from "../components/AuthModal";
import { UserProfileModal } from "../components/UserProfileModal";
import { AdminDashboardModal } from "../components/AdminDashboardModal";
import { SmartWatchModal } from "../components/SmartWatchModal";
import { Message, Conversation, EvidenceItem } from "../lib/types";
import { queryClinicalRAG } from "../lib/api";
import {
  getStoredConversations,
  saveConversation,
  getStoredMessages,
  saveStoredMessage,
  signOutUser,
} from "../lib/supabaseClient";

const DEFAULT_CONV_ID = "default-cbti-treatment";

const INITIAL_CONVERSATION: Conversation = {
  id: DEFAULT_CONV_ID,
  title: "First-line treatments for chronic insomnia",
  created_at: new Date().toISOString(),
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: "msg-user-1",
    conversation_id: DEFAULT_CONV_ID,
    sender: "user",
    content: "What are the first-line treatments for chronic insomnia?",
    text: "What are the first-line treatments for chronic insomnia?",
    created_at: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: "msg-bot-1",
    conversation_id: DEFAULT_CONV_ID,
    sender: "assistant",
    content: "**Clinical Recommendation:**\n\nAccording to the American Academy of Sleep Medicine (AASM) and VA/DoD 2025 Clinical Practice Guidelines, **Multicomponent Cognitive Behavioral Therapy for Insomnia (CBT-I)** is strongly recommended as the primary first-line intervention for chronic insomnia in adults.\n\n**Citations & Traceability:**\n- American Academy of Sleep Medicine Guidelines (2017) | Page 23\n- VA/DoD Clinical Practice Guideline for Chronic Insomnia Disorder (2020) | Page 15\n\n**Confidence & Evidence Strength:** High (Strong Consensus)\n**Clinical Disclaimer:** AI decision support grounded in official clinical practice guidelines.",
    text: "**Clinical Recommendation:**\n\nAccording to the American Academy of Sleep Medicine (AASM) and VA/DoD 2025 Clinical Practice Guidelines, **Multicomponent Cognitive Behavioral Therapy for Insomnia (CBT-I)** is strongly recommended as the primary first-line intervention for chronic insomnia in adults.\n\n**Citations & Traceability:**\n- American Academy of Sleep Medicine Guidelines (2017) | Page 23\n- VA/DoD Clinical Practice Guideline for Chronic Insomnia Disorder (2020) | Page 15\n\n**Confidence & Evidence Strength:** High (Strong Consensus)\n**Clinical Disclaimer:** AI decision support grounded in official clinical practice guidelines.",
    confidence: "HIGH",
    evidence: [
      {
        source: "American Academy of Sleep Medicine Guidelines (2017)",
        page: 23,
        section: "First-Line Interventions",
        text: "CBT-I is strongly recommended as the primary initial treatment for chronic insomnia in adults.",
        chunk_id: "aasm-p23",
      },
      {
        source: "VA/DoD Clinical Practice Guideline for the Management of Chronic Insomnia Disorder (2020)",
        page: 15,
        section: "CBT-I Multicomponent Protocol",
        text: "Strong recommendation for CBT-I before or concurrent with pharmacotherapy.",
        chunk_id: "vadod-p15",
      },
      {
        source: "NICE Guideline NG88: Sleep problems - assessment and management (2019)",
        page: 28,
        section: "Sleep Hygiene & Behavioral Therapy",
        text: "Structured sleep restriction, stimulus control, and sleep hygiene education.",
        chunk_id: "nice-p28",
      },
    ],
    created_at: new Date().toISOString(),
  },
];

export default function SomnusDashboard() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeNav, setActiveNav] = useState<string>("chats");

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("somnus_user_email") || "patient@somnus.health";
    }
    return "patient@somnus.health";
  });
  const [userRole, setUserRole] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const savedEmail = localStorage.getItem("somnus_user_email");
      if (savedEmail && (savedEmail === "easyyapp@gmail.com" || savedEmail.includes("owner"))) return "owner";
      return localStorage.getItem("somnus_user_role") || "user";
    }
    return "user";
  });
  const [activePortalView, setActivePortalView] = useState<"admin_dashboard" | "chatbot">("chatbot");
  const [topK, setTopK] = useState<number>(3);

  // Chat State
  const [conversations, setConversations] = useState<Conversation[]>([INITIAL_CONVERSATION]);
  const [activeConvId, setActiveConvId] = useState<string>(DEFAULT_CONV_ID);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Inspector & Modals
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(false);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceItem[]>(INITIAL_MESSAGES[1].evidence || []);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | undefined>("aasm-p23");

  const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState<boolean>(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isPatientFilesOpen, setIsPatientFilesOpen] = useState(false);
  const [isSmartWatchOpen, setIsSmartWatchOpen] = useState(false);
  const [isProtocolBuilderOpen, setIsProtocolBuilderOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);

  const handleToggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (typeof window !== "undefined") {
      localStorage.setItem("somnus_theme", nextTheme);
      if (nextTheme === "light") {
        document.body.classList.add("light-theme");
      } else {
        document.body.classList.remove("light-theme");
      }
    }
  };

  function generateUUID(): string {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      try {
        return crypto.randomUUID();
      } catch (e) {}
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  useEffect(() => {
    const savedTheme = (localStorage.getItem("somnus_theme") as "dark" | "light") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "light") {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }

    const savedEmail = localStorage.getItem("somnus_user_email") || "patient@somnus.health";
    const savedRole = localStorage.getItem("somnus_user_role") || "user";
    const emailClean = savedEmail.trim().toLowerCase();
    setUserEmail(emailClean);
    const role = emailClean === "easyyapp@gmail.com" || emailClean.includes("owner") ? "owner" : (savedRole || "user");
    setUserRole(role);
    setIsAuthenticated(true);
    loadUserData(emailClean);
  }, []);

  const loadUserData = async (targetEmail?: string) => {
    const activeEmail = (targetEmail || userEmail || "malak@somnus.health").toLowerCase();
    const convList = await getStoredConversations(activeEmail);

    if (convList && convList.length > 0) {
      setConversations(convList);
      const firstId = convList[0].id;
      setActiveConvId(firstId);
      const msgs = await getStoredMessages(firstId, activeEmail);
      if (msgs && msgs.length > 0) {
        setMessages(msgs);
        const lastBotMsg = [...msgs].reverse().find((m) => m.sender === "assistant");
        if (lastBotMsg && lastBotMsg.evidence) {
          setActiveEvidence(lastBotMsg.evidence);
          setHighlightedChunkId(lastBotMsg.evidence[0]?.chunk_id);
        }
      } else if (firstId === DEFAULT_CONV_ID) {
        setMessages(INITIAL_MESSAGES);
        for (const m of INITIAL_MESSAGES) {
          await saveStoredMessage(m, activeEmail);
        }
      }
    } else {
      // Seed initial conversation
      await saveConversation(INITIAL_CONVERSATION, activeEmail);
      for (const m of INITIAL_MESSAGES) {
        await saveStoredMessage(m, activeEmail);
      }
      setConversations([INITIAL_CONVERSATION]);
      setActiveConvId(DEFAULT_CONV_ID);
      setMessages(INITIAL_MESSAGES);
    }
  };

  const handleLoginSuccess = (email: string, role: string) => {
    const emailClean = email.trim().toLowerCase();
    const finalRole = emailClean === "easyyapp@gmail.com" || emailClean.includes("owner") ? "owner" : role;

    setUserEmail(emailClean);
    setUserRole(finalRole);
    setIsAuthenticated(true);
    localStorage.setItem("somnus_user_email", emailClean);
    localStorage.setItem("somnus_user_role", finalRole);
    setActivePortalView("chatbot");
    loadUserData(emailClean);
  };

  const handleSignOut = async () => {
    await signOutUser();
    localStorage.removeItem("somnus_user_email");
    localStorage.removeItem("somnus_user_role");
    setUserEmail(null);
    setUserRole("user");
    setIsAuthenticated(false);
    setConversations([]);
    setMessages([]);
    setActiveConvId("");
    setActiveEvidence([]);
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConvId(id);
    const activeEmail = (userEmail || "malak@somnus.health").toLowerCase();
    const msgs = await getStoredMessages(id, activeEmail);
    if (msgs && msgs.length > 0) {
      setMessages(msgs);
      const lastBotMsg = [...msgs].reverse().find((m) => m.sender === "assistant");
      if (lastBotMsg && lastBotMsg.evidence) {
        setActiveEvidence(lastBotMsg.evidence);
        setHighlightedChunkId(lastBotMsg.evidence[0]?.chunk_id);
      } else {
        setActiveEvidence([]);
      }
    } else if (id === DEFAULT_CONV_ID) {
      setMessages(INITIAL_MESSAGES);
    } else {
      setMessages([]);
      setActiveEvidence([]);
    }
  };

  const handleNewConsultation = async () => {
    const tempId = generateUUID();
    const activeEmail = (userEmail || "malak@somnus.health").toLowerCase();
    const newConv: Conversation = {
      id: tempId,
      title: lang === "en" ? "New Consultation" : "استشارة جديدة",
      created_at: new Date().toISOString(),
    };
    await saveConversation(newConv, activeEmail);
    setConversations((prev) => [newConv, ...prev.filter((c) => c.id !== tempId)]);
    setActiveConvId(tempId);
    setMessages([]);
    setActiveEvidence([]);
  };

  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim() || isLoading) return;

    let targetConvId = activeConvId || generateUUID();
    const activeEmail = (userEmail || "malak@somnus.health").toLowerCase();

    // Check if the current conversation is empty/new and should take this question as its title
    const activeConv = conversations.find((c) => c.id === targetConvId);
    const isNewOrEmpty = !activeConv || activeConv.title === "New Consultation" || activeConv.title === "استشارة جديدة" || messages.length === 0;

    const title = isNewOrEmpty
      ? queryText.length > 36
        ? queryText.slice(0, 34) + "..."
        : queryText
      : activeConv?.title || queryText.slice(0, 34);

    const updatedConv: Conversation = {
      id: targetConvId,
      title,
      created_at: activeConv?.created_at || new Date().toISOString(),
    };

    await saveConversation(updatedConv, activeEmail);

    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== targetConvId);
      return [updatedConv, ...filtered];
    });

    const userMsg: Message = {
      id: generateUUID(),
      conversation_id: targetConvId,
      sender: "user",
      content: queryText,
      text: queryText,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    await saveStoredMessage(userMsg, activeEmail);
    setIsLoading(true);

    const startTime = Date.now();
    try {
      const response = await queryClinicalRAG(queryText, userRole === "owner" || userRole === "admin" ? topK : 3);

      const elapsed = Date.now() - startTime;
      if (elapsed < 700) {
        await new Promise((resolve) => setTimeout(resolve, 700 - elapsed));
      }

      const botMsg: Message = {
        id: generateUUID(),
        conversation_id: targetConvId,
        sender: "assistant",
        content: response.answer,
        text: response.answer,
        confidence: response.confidence || "HIGH",
        evidence: response.evidence || [],
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMsg]);
      await saveStoredMessage(botMsg, activeEmail);

      if (response.evidence && response.evidence.length > 0) {
        setActiveEvidence(response.evidence);
        setHighlightedChunkId(response.evidence[0]?.chunk_id);
        setIsInspectorOpen(true);
      } else {
        setActiveEvidence([]);
        setHighlightedChunkId(undefined);
      }
    } catch (err) {
      console.error("Clinical CDS error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLiveVoiceSync = async (userText: string, botText: string, evidence?: any[]) => {
    let targetConvId = activeConvId || generateUUID();
    const activeEmail = (userEmail || "malak@somnus.health").toLowerCase();

    const userMsg: Message = {
      id: generateUUID(),
      conversation_id: targetConvId,
      sender: "user",
      content: userText,
      text: userText,
      created_at: new Date(Date.now() - 2000).toISOString(),
    };

    const botMsg: Message = {
      id: generateUUID(),
      conversation_id: targetConvId,
      sender: "assistant",
      content: botText,
      text: botText,
      confidence: "HIGH",
      evidence: evidence || [],
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (evidence && evidence.length > 0) {
      setActiveEvidence(evidence);
      setHighlightedChunkId(evidence[0]?.chunk_id);
    }

    try {
      await saveStoredMessage(userMsg, activeEmail);
      await saveStoredMessage(botMsg, activeEmail);
    } catch (e) {}
  };

  const handleOpenSourceInspector = (evidence: EvidenceItem[], chunkId?: string) => {
    setActiveEvidence(evidence);
    setHighlightedChunkId(chunkId || evidence[0]?.chunk_id);
    setIsInspectorOpen(true);
  };

  if (!isAuthenticated || !userEmail) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} lang={lang} />;
  }

  if ((userRole === "owner" || userRole === "admin") && activePortalView === "admin_dashboard") {
    return (
      <AdminPortalView
        userEmail={userEmail}
        userRole={userRole}
        onOpenChatbot={() => setActivePortalView("chatbot")}
        onSignOut={handleSignOut}
        lang={lang}
        onToggleLang={() => setLang(lang === "en" ? "ar" : "en")}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currentTopK={topK}
        onUpdateTopK={(newK) => setTopK(newK)}
      />
    );
  }

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`flex h-screen ${
        theme === "light" ? "bg-[#f8faff] text-slate-900 light-theme" : "bg-[#0d1021] text-slate-100"
      } overflow-hidden font-sans relative`}
    >
      {/* 1. Left Unified Sidebar */}
      <Sidebar
        lang={lang}
        conversations={conversations}
        activeConversationId={activeConvId}
        onSelectConversation={handleSelectConversation}
        onNewConsultation={handleNewConsultation}
        onOpenPatientFiles={() => setIsPatientFilesOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          if (nav === "sleepTracker") setIsPatientFilesOpen(true);
          if (nav === "history") setIsPatientFilesOpen(true);
          if (nav === "saved") setIsExportModalOpen(true);
          if (nav === "profile") setIsProfileModalOpen(true);
          if (nav === "settings") setIsSettingsModalOpen(true);
        }}
        userEmail={userEmail}
        userRole={userRole}
        onOpenAuth={() => setIsProfileModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenAdminDashboard={() => setActivePortalView("admin_dashboard")}
        onSignOut={handleSignOut}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Center Main Chat Area */}
      <div
        className={`flex-1 flex flex-col justify-between overflow-hidden relative border-x transition-colors ${
          theme === "light"
            ? "bg-[#fafbff] border-[#eef1f6]"
            : "bg-[#13152c]/60 border-[#22254a]/40 backdrop-blur-md"
        }`}
      >
        {/* Top Header */}
        <Header
          title={activeConv?.title || (lang === "en" ? "Insomnia Consultation" : "استشارة الأرق")}
          lang={lang}
          onToggleLang={() => setLang(lang === "en" ? "ar" : "en")}
          onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
          onToggleInspector={() => setIsInspectorOpen(!isInspectorOpen)}
          isInspectorOpen={isInspectorOpen}
          userEmail={userEmail}
          onNewChat={handleNewConsultation}
          onSignOut={handleSignOut}
          onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          theme={theme}
        />

        {/* Chat Stream Area */}
        <ChatArea
          lang={lang}
          messages={messages}
          isLoading={isLoading}
          onOpenSourceInspector={handleOpenSourceInspector}
          onRegenerate={() => {
            if (messages.length > 0) {
              const lastUserMsg = [...messages].reverse().find((m) => m.sender === "user");
              if (lastUserMsg) handleSendMessage(lastUserMsg.text);
            }
          }}
          onSendMessage={handleSendMessage}
          theme={theme}
        />

        {/* Floating Chat Input Bar */}
        <ChatInput
          lang={lang}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
          theme={theme}
        />
      </div>

      {/* 3. Right Widgets Panel */}
      <SourceInspector
        lang={lang}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        evidence={activeEvidence}
        highlightedChunkId={highlightedChunkId}
        onOpenSleepModal={() => setIsPatientFilesOpen(true)}
        onOpenAboutModal={() => setIsSettingsModalOpen(true)}
        theme={theme}
      />

      {/* Live Voice Chat Modal */}
      <LiveVoiceModal
        isOpen={isLiveVoiceOpen}
        onClose={() => setIsLiveVoiceOpen(false)}
        onSendToChat={handleLiveVoiceSync}
        lang={lang}
      />

      {/* Other Modals */}
      <AdminDashboardModal
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
        lang={lang}
        currentTopK={topK}
        onUpdateTopK={(newK) => setTopK(newK)}
      />

      <EmergencyProtocolModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
      />

      <PatientFilesModal
        isOpen={isPatientFilesOpen}
        onClose={() => setIsPatientFilesOpen(false)}
        onOpenSmartWatch={() => setIsSmartWatchOpen(true)}
      />

      <SmartWatchModal
        isOpen={isSmartWatchOpen}
        onClose={() => setIsSmartWatchOpen(false)}
        userEmail={userEmail || "malak@somnus.health"}
        onSendToChat={handleSendMessage}
      />

      <ProtocolBuilderModal
        isOpen={isProtocolBuilderOpen}
        onClose={() => setIsProtocolBuilderOpen(false)}
      />

      <ExportSessionModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        messages={messages}
        sessionTitle={activeConv?.title || "Insomnia Consultation"}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        lang={lang}
        onToggleLang={() => setLang(lang === "en" ? "ar" : "en")}
        userRole={userRole}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        userEmail={userEmail}
        onAuthSuccess={(email, role) => {
          const assignedRole = email === "easyyapp@gmail.com" || email.includes("admin") || email.includes("owner") ? "owner" : (role || "user");
          setUserEmail(email);
          setUserRole(assignedRole);
          if (typeof window !== "undefined") {
            localStorage.setItem("somnus_user_email", email);
            localStorage.setItem("somnus_user_role", assignedRole);
          }
          setIsAuthModalOpen(false);
          loadUserData(email);
        }}
      />

      {userEmail && (
        <UserProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          userEmail={userEmail}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}
