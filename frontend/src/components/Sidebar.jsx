
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Bot,
  MessageSquare,
  Database,
  Plus,
  Search,
  Pin,
  PinOff,
  Pencil,
  Trash2,
  MoreHorizontal,
  X,
  Menu,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";

function Sidebar({ collapsed, onToggle, width, onResize }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const {
    conversations,
    activeChatId,
    createChat,
    selectChat,
    togglePin,
    renameChat,
    deleteChat,
  } = useChat();

  const [search, setSearch] = useState("");
  const [menuChatId, setMenuChatId] = useState(null);

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/login", { replace: true });
  };

  const isCollapsed = collapsed && !isHovered;

  const navItems = [
    {
      name: "Chat",
      path: "/chat",
      icon: MessageSquare,
    },
  ];

  const filteredChats = conversations.filter((chat) => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return true;

    const titleMatch = (chat.title || "")
      .toLowerCase()
      .includes(searchTerm);

    const messageMatch = (chat.messages || []).some(
      (message) =>
        (message.content || "")
          .toLowerCase()
          .includes(searchTerm)
    );

    return titleMatch || messageMatch;
  });

  const pinnedChats = filteredChats.filter(
    (chat) => chat.isPinned
  );

  const recentChats = filteredChats
    .filter((chat) => !chat.isPinned)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    );

  const handleNewChat = () => {
    createChat();
    navigate("/chat");

    setSearch("");
    setMobileOpen(false);
    setMenuChatId(null);
  };

  const handleSelectChat = (chatId) => {
    selectChat(chatId);
    navigate("/chat");

    setMobileOpen(false);
    setMenuChatId(null);
  };

  const handleRename = (chat) => {
    const newTitle = window.prompt(
      "Enter new chat name:",
      chat.title
    );

    if (newTitle !== null && newTitle.trim()) {
      renameChat(chat.id, newTitle.trim());
    }

    setMenuChatId(null);
  };

  const handleDelete = (chatId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (confirmed) {
      deleteChat(chatId);
    }

    setMenuChatId(null);
  };

  const handleMenuOpen = (event, chatId) => {
    event.stopPropagation();

    if (menuChatId === chatId) {
      setMenuChatId(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const menuWidth = 160;

    const left = isCollapsed
      ? rect.right + 8
      : rect.right - menuWidth;

    setMenuPosition({
      top: rect.bottom + 5,
      left: Math.max(
        8,
        Math.min(left, window.innerWidth - menuWidth - 8)
      ),
    });

    setMenuChatId(chatId);
  };

  const renderChat = (chat) => (
    <div
      key={chat.id}
      className={`group relative flex items-center rounded-lg transition ${
        activeChatId === chat.id
          ? "bg-indigo-50 dark:bg-indigo-500/15"
          : "hover:bg-slate-100 dark:hover:bg-[#2F2F2F]"
      }`}
    >
      <button
        type="button"
        onClick={() => handleSelectChat(chat.id)}
        title={isCollapsed ? chat.title : undefined}
        className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs ${
          activeChatId === chat.id
            ? "font-semibold text-indigo-700 dark:text-indigo-300"
            : "text-slate-600 dark:text-[#B4B4B4]"
        } ${isCollapsed ? "md:justify-center md:px-0" : ""}`}
      >
        <MessageSquare size={15} className="shrink-0" />

        <span className={isCollapsed ? "md:hidden truncate" : "truncate"}>
          {chat.title}
        </span>
      </button>

      <button
        type="button"
        onClick={(event) => handleMenuOpen(event, chat.id)}
        className="mr-1 shrink-0 rounded-md p-1.5 text-slate-400 opacity-100 transition hover:bg-slate-200 dark:hover:bg-[#424242] md:opacity-0 md:group-hover:opacity-100"
        title="Chat options"
      >
        <MoreHorizontal size={16} />
      </button>
    </div>
  );

  const expandedContent = isCollapsed ? "md:hidden" : "";

  return (
    <>
      {/* MOBILE TOGGLE */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        title="Open sidebar"
        className="fixed left-3 top-3 z-40 rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm dark:border-[#424242] dark:bg-[#171717] dark:text-white md:hidden"
      >
        <Menu size={19} />
      </button>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div
          onClick={() => {
            setMobileOpen(false);
            setMenuChatId(null);
          }}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          if (!isResizing) {
            setIsHovered(false);
          }
        }}
        style={{
          "--sidebar-width": isCollapsed ? "68px" : `${width}px`,
        }}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col overflow-visible border-r border-slate-200 bg-white transition-[width,transform] duration-300 ease-in-out dark:border-[#424242] dark:bg-[#171717] md:relative md:inset-auto md:z-auto md:h-screen md:translate-x-0 md:w-[var(--sidebar-width)] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* BRAND */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-[#424242] ${
            isCollapsed
              ? "justify-between px-4 md:justify-center md:px-0"
              : "justify-between px-5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-xl bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Bot size={21} />
            </div>

            <div className={expandedContent}>
              <h1 className="whitespace-nowrap text-sm font-bold text-slate-900 dark:text-white">
                RAGify AI
              </h1>

              <p className="whitespace-nowrap text-[10px] text-slate-500 dark:text-[#B4B4B4]">
                Intelligent Research
              </p>
            </div>
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggle}
              title="Collapse sidebar"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F] md:block"
            >
              <PanelLeftClose size={18} />
            </button>
          )}

          {isCollapsed && (
            <button
              type="button"
              onClick={onToggle}
              title="Expand sidebar"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F] md:block"
            >
              <PanelLeftOpen size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-slate-500 md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* NEW CHAT */}
        <div className={`shrink-0 ${isCollapsed ? "p-3 md:px-2" : "p-4"}`}>
          <button
            type="button"
            onClick={handleNewChat}
            title="New Chat"
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-indigo-500 dark:bg-[#2F2F2F] dark:text-white dark:hover:bg-[#383838] ${
              isCollapsed ? "md:px-0" : ""
            }`}
          >
            <Plus size={17} />
            <span className={expandedContent}>New Chat</span>
          </button>
        </div>

        {/* SEARCH */}
        <div className={`shrink-0 ${isCollapsed ? "px-3 pb-3 md:px-2" : "px-4 pb-4"}`}>
          <div
            className={`flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-[#424242] dark:bg-[#2F2F2F] ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <button
              type="button"
              title="Search chats"
              onClick={() => {
                if (isCollapsed) onToggle();
              }}
              className="shrink-0 py-2.5 text-slate-400"
            >
              <Search size={15} />
            </button>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search chats and messages..."
              className={`w-full min-w-0 bg-transparent py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 dark:text-white ${expandedContent}`}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                title="Clear search"
                className={expandedContent}
              >
                <X size={14} className="text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* NAVIGATION */}
        <div className={`shrink-0 ${isCollapsed ? "px-3 md:px-2" : "px-4"}`}>
          <p className={`mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#8E8E8E] ${expandedContent}`}>
            Workspace
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  title={isCollapsed ? item.name : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                      isCollapsed ? "md:justify-center md:px-0" : ""
                    } ${
                      isActive
                        ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-100 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F]"
                    }`
                  }
                >
                  <Icon size={17} className="shrink-0" />
                  <span className={expandedContent}>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* CHAT HISTORY */}
        <div className={`mt-7 flex min-h-0 flex-1 flex-col overflow-hidden ${isCollapsed ? "px-3 md:px-2" : "px-3"}`}>
          <div className={`mb-3 flex items-center justify-between px-2 ${expandedContent}`}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#8E8E8E]">
              Your Conversations
            </p>

            <span className="text-[10px] text-slate-400">
              {filteredChats.length}
            </span>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-3">
            {pinnedChats.length > 0 && (
              <section>
                <p className={`mb-2 flex items-center gap-2 px-2 text-[10px] font-semibold text-slate-500 dark:text-[#B4B4B4] ${expandedContent}`}>
                  <Pin size={12} />
                  Pinned
                </p>

                <div className="space-y-1">
                  {pinnedChats.map(renderChat)}
                </div>
              </section>
            )}

            {recentChats.length > 0 && (
              <section>
                <p className={`mb-2 px-2 text-[10px] font-semibold text-slate-500 dark:text-[#B4B4B4] ${expandedContent}`}>
                  Recent
                </p>

                <div className="space-y-1">
                  {recentChats.map(renderChat)}
                </div>
              </section>
            )}

            {filteredChats.length === 0 && (
              <div className={`px-3 py-8 text-center ${expandedContent}`}>
                <Search size={22} className="mx-auto mb-3 text-slate-400" />

                <p className="text-xs font-medium text-slate-500 dark:text-[#B4B4B4]">
                  No matching chats found
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  Try another keyword.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* KNOWLEDGE BASE */}
        <div className={`shrink-0 border-t border-slate-200 py-4 dark:border-[#424242] ${isCollapsed ? "px-3 md:px-2" : "px-4"}`}>
          <p className={`mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#8E8E8E] ${expandedContent}`}>
            Knowledge Base
          </p>

          <button
            type="button"
            title="Documents"
            onClick={() => {
              navigate("/documents");
              setMobileOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F] ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <Database size={17} className="shrink-0" />
            <span className={expandedContent}>Documents</span>
          </button>
        </div>

        {/* USER PROFILE */}
        <div className={`shrink-0 border-t border-slate-200 py-4 dark:border-[#424242] ${isCollapsed ? "px-3 md:px-2" : "p-4"}`}>
          <div
            title="User profile"
            className={`flex items-center gap-3 rounded-xl bg-slate-100 p-3 dark:bg-[#2F2F2F] ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <div className="shrink-0 rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <User size={17} />
            </div>

            <div className={`min-w-0 flex-1 ${expandedContent}`}>
              <p className="truncate text-xs font-semibold text-slate-700 dark:text-white">
                {user?.username || "User"}
              </p>

              <p className="truncate text-[10px] text-slate-500 dark:text-[#B4B4B4]">
                {user?.email || "Local AI Workspace"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className={`mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <LogOut size={17} className="shrink-0" />
            <span className={expandedContent}>Logout</span>
          </button>
        </div>

        {/* RESIZE HANDLE */}
        <div
          onPointerDown={(event) => {
            if (window.innerWidth < 768) return;

            event.preventDefault();

            setIsResizing(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
              return;
            }

            onResize(Math.min(380, Math.max(220, event.clientX)));
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }

            setIsResizing(false);
          }}
          onPointerCancel={() => setIsResizing(false)}
          className="absolute right-0 top-0 z-[60] hidden h-full w-1 cursor-col-resize bg-transparent transition hover:bg-indigo-500 active:bg-indigo-600 md:block"
          title="Drag to resize sidebar"
        />
      </aside>

      {/* CHAT OPTIONS POPUP */}
      {menuChatId && (
        <>
          <div
            className="fixed inset-0 z-[90]"
            onClick={() => setMenuChatId(null)}
          />

          <div
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
            }}
            className="z-[100] w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-[#424242] dark:bg-[#2F2F2F]"
          >
            {(() => {
              const chat = conversations.find(
                (item) => item.id === menuChatId
              );

              if (!chat) return null;

              return (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      togglePin(chat.id);
                      setMenuChatId(null);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-[#424242]"
                  >
                    {chat.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                    {chat.isPinned ? "Unpin chat" : "Pin chat"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRename(chat)}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-[#424242]"
                  >
                    <Pencil size={14} />
                    Rename
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(chat.id)}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </>
              );
            })()}
          </div>
        </>
      )}
    </>
  );
}

export default Sidebar;
