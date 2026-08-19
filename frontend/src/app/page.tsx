"use client";

import React, { useState, useEffect } from "react";
import { LoginPage } from "../components/LoginPage";
import { AdminPortalView } from "../components/AdminPortalView";
import { RailSidebar } from "../components/RailSidebar";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { ChatArea } from "../components/ChatArea";
import { ChatInput } from "../components/ChatInput";
import { SourceInspector } from "../components/SourceInspector";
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
  isSupabaseConfigured,
  supabase,
} from "../lib/supabaseClient";

export default function SomnusDashboard() {
  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeNav, setActiveNav] = useState<"chats" | "protocolBuilder" | "clinicalTrials" | "knowledgeBase" | "smartwatch">("chats");
  
  // Authentication & Role View Routing
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>("user");
  const [activePortalView, setActivePortalView] = useState<"admin_dashboard" | "chatbot">("chatbot");
  const [topK, setTopK] = useState<number>(3);

  // Chatbot State
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Inspector & Modals
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(true);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceItem[]>([]);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | undefined>(undefined);

  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isPatientFilesOpen, setIsPatientFilesOpen] = useState(false);
  const [isSmartWatchOpen, setIsSmartWatchOpen] = useState(false);
  const [isProtocolBuilderOpen, setIsProtocolBuilderOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);

  // Toggle Theme Handler
  const handleToggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (typeof window !== "undefined") {
      localStorage.setItem("somnus_theme", nextTheme);
      document.body.classList.toggle("light-theme", nextTheme === "light");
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

  // 1. Initial Mount & Session Check
  useEffect(() => {
    setMounted(true);

    const savedTheme = (localStorage.getItem("somnus_theme") as "dark" | "light") || "dark";
    setTheme(savedTheme);
    document.body.classList.toggle("light-theme", savedTheme === "light");

    const savedEmail = localStorage.getItem("somnus_user_email");
    const savedRole = localStorage.getItem("somnus_user_role");

    if (savedEmail) {
      const emailClean = savedEmail.trim().toLowerCase();
      setUserEmail(emailClean);
      const role = emailClean === "easyyapp@gmail.com" || emailClean.includes("owner") ? "owner" : (savedRole || "user");
      setUserRole(role);
      setIsAuthenticated(true);
      if (role === "owner" || role === "admin") {
        setActivePortalView("admin_dashboard");
      } else {
        setActivePortalView("chatbot");
      }
      loadUserData(emailClean);
    }
  }, []);

  const loadUserData = async (targetEmail?: string) => {
    const activeEmail = (targetEmail || userEmail || localStorage.getItem("somnus_user_email") || "guest").toLowerCase();
    const convList = await getStoredConversations(activeEmail);
    setConversations(convList);
    if (convList.length > 0) {
      const firstId = convList[0].id;
      setActiveConvId(firstId);
      const msgs = await getStoredMessages(firstId, activeEmail);
      setMessages(msgs);
      const lastBotMsg = [...msgs].reverse().find((m) => m.sender === "assistant");
      if (lastBotMsg && lastBotMsg.evidence) {
        setActiveEvidence(lastBotMsg.evidence);
        setHighlightedChunkId(lastBotMsg.evidence[0]?.chunk_id);
      } else {
        setActiveEvidence([]);
      }
    } else {
      const newId = generateUUID();
      setActiveConvId(newId);
      setMessages([]);
      setActiveEvidence([]);
    }
  };

  const handleLoginSuccess = (email: string, role: string) => {
    const emailClean = email.trim().toLowerCase();
    const finalRole = emailClean === "easyyapp@gmail.com" || emailClean.includes("owner") ? "owner" : role;
    
    // Clear previous session memory completely
    setConversations([]);
    setMessages([]);
    setActiveEvidence([]);
    setActiveConvId(generateUUID());

    setUserEmail(emailClean);
    setUserRole(finalRole);
    setIsAuthenticated(true);
    localStorage.setItem("somnus_user_email", emailClean);
    localStorage.setItem("somnus_user_role", finalRole);

    if (finalRole === "owner" || finalRole === "admin") {
      setActivePortalView("admin_dashboard");
    } else {
      setActivePortalView("chatbot");
    }
    loadUserData(emailClean);
  };

  const handleSignOut = async () => {
    await signOutUser();
    localStorage.removeItem("somnus_user_email");
    localStorage.removeItem("somnus_user_role");
    setUserEmail(null);
    setUserRole("user");
    setIsAuthenticated(false);
    setActivePortalView("chatbot");
    setConversations([]);
    setMessages([]);
    setActiveConvId("");
    setActiveEvidence([]);
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConvId(id);
    const activeEmail = (userEmail || localStorage.getItem("somnus_user_email") || "guest").toLowerCase();
    const msgs = await getStoredMessages(id, activeEmail);
    setMessages(msgs);
    if (msgs.length > 0) {
      const lastBotMsg = [...msgs].reverse().find((m) => m.sender === "assistant");
      if (lastBotMsg && lastBotMsg.evidence) {
        setActiveEvidence(lastBotMsg.evidence);
        setHighlightedChunkId(lastBotMsg.evidence[0]?.chunk_id);
      } else {
        setActiveEvidence([]);
      }
    } else {
      setActiveEvidence([]);
    }
  };

  const handleNewConsultation = async () => {
    const tempId = generateUUID();
    const newConv: Conversation = {
      id: tempId,
      title: lang === "en" ? "New Consultation" : "استشارة جديدة",
      created_at: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(tempId);
    setMessages([]);
    setActiveEvidence([]);
  };

  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim() || isLoading) return;

    let targetConvId = activeConvId || generateUUID();
    const activeEmail = (userEmail || localStorage.getItem("somnus_user_email") || "guest").toLowerCase();

    const title = queryText.length > 36 ? queryText.slice(0, 34) + "..." : queryText;
    const initialConv: Conversation = {
      id: targetConvId,
      title,
      created_at: new Date().toISOString(),
    };
    
    const realId = await saveConversation(initialConv, activeEmail);
    targetConvId = realId;
    setActiveConvId(realId);
    
    setConversations((prev) => {
      const existing = prev.filter((c) => c.id !== activeConvId && c.id !== realId);
      return [{ ...initialConv, id: realId, title }, ...existing];
    });

    const userMsg: Message = {
      id: generateUUID(),
      conversation_id: targetConvId,
      sender: "user",
      content: queryText,
      text: queryText,
      created_at: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    await saveStoredMessage(userMsg, activeEmail);
    setIsLoading(true);

    try {
      const response = await queryClinicalRAG(queryText, userRole === "owner" || userRole === "admin" ? topK : 3);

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

  const handleOpenSourceInspector = (evidence: EvidenceItem[], chunkId?: string) => {
    setActiveEvidence(evidence);
    setHighlightedChunkId(chunkId || evidence[0]?.chunk_id);
    setIsInspectorOpen(true);
  };

  // Prevent SSR Hydration Mismatch
  if (!mounted) {
    return (
      <div className="flex h-screen bg-[#13161f] items-center justify-center text-slate-400 font-mono text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
          <span>Loading Somnus Clinical Decision System...</span>
        </div>
      </div>
    );
  }

  // 1. First Screen: Sign-in Gate
  if (!isAuthenticated || !userEmail) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} lang={lang} />;
  }

  // 2. Executive View for Admin / Owner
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

  // 3. Clinical CDS Chatbot Workspace
  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`flex h-screen ${theme === "light" ? "bg-[#f8fafc] text-slate-900 light-theme" : "bg-[#0d101a] text-slate-100"} overflow-hidden font-sans relative`}
    >
      {/* High-Resolution Subtle Ambient Medical Sleep Wave Texture */}
      <div
        className={`fixed inset-0 bg-cover bg-center bg-no-repeat pointer-events-none transition-all duration-500 ${
          theme === "light" ? "opacity-45 mix-blend-multiply" : "opacity-20 mix-blend-screen"
        }`}
        style={{
          backgroundImage: `url('${theme === "light" ? "/medical_sleep_light_mesh.jpg" : "/medical_sleep_mesh.jpg"}')`,
        }}
      />
      {/* 1. Far-Left Slim Navigation Dock / Rail */}
      <RailSidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          if (nav === "smartwatch") setIsSmartWatchOpen(true);
          if (nav === "protocolBuilder") setIsProtocolBuilderOpen(true);
          if (nav === "clinicalTrials") setIsProtocolBuilderOpen(true);
          if (nav === "knowledgeBase") setIsSettingsModalOpen(true);
        }}
        lang={lang}
        onToggleLang={() => setLang(lang === "en" ? "ar" : "en")}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={() => setIsProfileModalOpen(true)}
        userEmail={userEmail}
        userRole={userRole}
        onOpenAdminDashboard={() => setActivePortalView("admin_dashboard")}
      />

      {/* 2. Secondary Sidebar: "My Consultations / My Chats" */}
      <Sidebar
        lang={lang}
        conversations={conversations}
        activeConversationId={activeConvId}
        onSelectConversation={handleSelectConversation}
        onNewConsultation={handleNewConsultation}
        onOpenPatientFiles={() => setIsPatientFilesOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
      />

      {/* 3. Center Main Chat Stream Area */}
      <div className="flex-1 flex flex-col justify-between bg-[#161922] overflow-hidden relative">
        {/* Top Header */}
        <Header
          title={activeConv?.title || (lang === "en" ? "Clinical Insomnia Consultation" : "استشارة سريرية")}
          lang={lang}
          onToggleLang={() => setLang(lang === "en" ? "ar" : "en")}
          onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
          onToggleInspector={() => setIsInspectorOpen(!isInspectorOpen)}
          isInspectorOpen={isInspectorOpen}
        />

        {/* Chat Stream with Smooth Auto-Scroll */}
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
        />

        {/* Floating Chat Input Bar */}
        <ChatInput
          lang={lang}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>

      {/* 4. Right Slide-Over Source Inspector */}
      <SourceInspector
        lang={lang}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        evidence={activeEvidence}
        highlightedChunkId={highlightedChunkId}
      />

      {/* 5. Modals & Admin Dashboard */}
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
        userEmail={userEmail || "patient@care.com"}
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
        sessionTitle={activeConv?.title || "Clinical Consultation"}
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
