import { useState, useEffect, useRef } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import AppDownloadLink from "../components/AppDownloadLink";
import { t } from "../i18n";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Pin,
  Folder,
  Star,
  Archive,
  Undo2,
  X,
  Check,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading,
  Heading2,
  Calendar,
  Strikethrough,
  Code,
  Quote,
  CheckSquare,
  Link as LinkIcon,
  Table,
  Minus,
  Save,
  Download,
  Upload,
  CheckCircle2,
  FileText,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Eraser,
  AlertCircle,
  LayoutGrid,
  ListFilter,
  Sparkles,
  Palette,
  Image as ImageIcon,
  Mic,
  MicOff,
  FolderPlus,
} from "lucide-react";

const getTodayStr = () => new Date().toISOString().split("T")[0];

const getTodayDayIndex = () => {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
};

const DAYS_OF_WEEK = [
  { id: "mon", index: 1, name: "PAZARTESİ", short: "Pzt" },
  { id: "tue", index: 2, name: "SALI", short: "Sal" },
  { id: "wed", index: 3, name: "ÇARŞAMBA", short: "Çar" },
  { id: "thu", index: 4, name: "PERŞEMBE", short: "Per" },
  { id: "fri", index: 5, name: "CUMA", short: "Cum" },
  { id: "sat", index: 6, name: "CUMARTESİ", short: "Cmt" },
  { id: "sun", index: 7, name: "PAZAR", short: "Paz" },
];

const THEMES = {
  green: {
    id: "green",
    name: "Yeşil",
    bgMain: "bg-[#a3e6cd]",
    bgInner: "bg-[#c1f0df]",
    accent: "bg-[#26cc94]",
    hoverAccent: "hover:bg-[#1eb883]",
    tagBg: "bg-[#c1f0df]",
  },
  yellow: {
    id: "yellow",
    name: "Sarı",
    bgMain: "bg-amber-200",
    bgInner: "bg-amber-100",
    accent: "bg-amber-400",
    hoverAccent: "hover:bg-amber-500",
    tagBg: "bg-amber-100",
  },
  blue: {
    id: "blue",
    name: "Mavi",
    bgMain: "bg-sky-200",
    bgInner: "bg-sky-100",
    accent: "bg-sky-400",
    hoverAccent: "hover:bg-sky-500",
    tagBg: "bg-sky-100",
  },
  purple: {
    id: "purple",
    name: "Mor",
    bgMain: "bg-violet-200",
    bgInner: "bg-violet-50",
    accent: "bg-violet-500",
    hoverAccent: "hover:bg-violet-600",
    tagBg: "bg-violet-100",
  },
  pink: {
    id: "pink",
    name: "Pembe",
    bgMain: "bg-fuchsia-200",
    bgInner: "bg-fuchsia-50",
    accent: "bg-fuchsia-500",
    hoverAccent: "hover:bg-fuchsia-600",
    tagBg: "bg-fuchsia-100",
  },
  orange: {
    id: "orange",
    name: "Turuncu",
    bgMain: "bg-orange-200",
    bgInner: "bg-orange-100",
    accent: "bg-orange-400",
    hoverAccent: "hover:bg-orange-500",
    tagBg: "bg-orange-100",
  },
  teal: {
    id: "teal",
    name: "Turkuaz",
    bgMain: "bg-cyan-200",
    bgInner: "bg-cyan-50",
    accent: "bg-cyan-500",
    hoverAccent: "hover:bg-cyan-600",
    tagBg: "bg-cyan-100",
  },
  red: {
    id: "red",
    name: "Kırmızı",
    bgMain: "bg-orange-200",
    bgInner: "bg-orange-50",
    accent: "bg-red-500",
    hoverAccent: "hover:bg-red-600",
    tagBg: "bg-orange-100",
  },
  lime: {
    id: "lime", name: "Limon", bgMain: "bg-lime-200", bgInner: "bg-lime-100", accent: "bg-lime-400", hoverAccent: "hover:bg-lime-500", tagBg: "bg-lime-100",
  },
  indigo: {
    id: "indigo", name: "İndigo", bgMain: "bg-indigo-200", bgInner: "bg-indigo-100", accent: "bg-indigo-400", hoverAccent: "hover:bg-indigo-500", tagBg: "bg-indigo-100",
  },
  rose: {
    id: "rose", name: "Gül", bgMain: "bg-rose-200", bgInner: "bg-rose-100", accent: "bg-rose-400", hoverAccent: "hover:bg-rose-500", tagBg: "bg-rose-100",
  },
  slate: {
    id: "slate", name: "Gece", bgMain: "bg-slate-300", bgInner: "bg-slate-100", accent: "bg-slate-400", hoverAccent: "hover:bg-slate-500", tagBg: "bg-slate-100",
  },
};

const DEFAULT_CATEGORIES = ["Tümü", "Genel", "İş", "Kişisel", "Ders"];

const initialNotes = [
  {
    id: "1",
    title: "Günün Notu",
    content:
      "<h3>Bugünün Planı</h3><ul><li>Zozis Not Defterini İncele</li><li>Özellikler paneliyle notunu özelleştir</li></ul>",
    category: "Ders",
    tags: ["#günlük", "#plan"],
    isPinned: true,
    isFavorite: true,
    isArchived: false,
    isDeleted: false,
    dayId: "mon",
    date: getTodayStr(),
  },
];

const escapeHtml = (str) =>
  str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const stripHtml = (html) => {
  if (!html) return "";
  if (typeof document === "undefined") return html.replace(/<[^>]*>/g, "");
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

export default function NotesApp() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem("zozis_rich_notes_v10");
      return saved ? JSON.parse(saved) : initialNotes;
    } catch {
      return initialNotes;
    }
  });

  const [currentTheme, setCurrentTheme] = useState(() => {
    try {
      return localStorage.getItem("zozis_theme") || "green";
    } catch {
      return "green";
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem("zozis_categories");
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });
  const initialCloudDataRef = useRef({ notes, categories, currentTheme });
  const showToastRef = useRef(null);

  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [cloudReady, setCloudReady] = useState(false);

  const [activeTab, setActiveTab] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [selectedDay, setSelectedDay] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("newest");

  const [activeNote, setActiveNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [titleInput, setTitleInput] = useState("");
  const [contentInput, setContentInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Genel");
  const [dayInput, setDayInput] = useState("mon");
  const [tagsInput, setTagsInput] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [focusMode, setFocusMode] = useState(false);
  const [fontSize, setFontSize] = useState("normal");
  const [showCustomization, setShowCustomization] = useState(false);
  const [cardDensity, setCardDensity] = useState("comfortable");
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const recognitionRef = useRef(null);
  const imageInputRef = useRef(null);
  const currentDayIndex = getTodayDayIndex();

  const themeConfig = THEMES[currentTheme] || THEMES.green;
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return undefined;

    const dataRef = doc(db, "users", user.uid, "app", "notes");
    let initializing = true;
    return onSnapshot(dataRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setNotes(Array.isArray(data.notes) ? data.notes : initialNotes);
        setCategories(Array.isArray(data.categories) ? data.categories : DEFAULT_CATEGORIES);
        setCurrentTheme(typeof data.currentTheme === "string" ? data.currentTheme : "green");
      } else if (initializing) {
        try {
          await setDoc(dataRef, { ...initialCloudDataRef.current, updatedAt: new Date().toISOString() });
        } catch (error) {
          console.error("Firestore ilk kayıt hatası:", error);
          showToastRef.current?.("Notlar buluta aktarılamadı. Firestore kurallarını kontrol edin.");
        }
      }
      initializing = false;
      setCloudReady(true);
    }, (error) => {
      console.error("Firestore bağlantı hatası:", error);
      showToastRef.current?.("Bulut notları açılamadı. Firestore kurallarını kontrol edin.");
    });
  }, []);

  useEffect(() => {
    if (!cloudReady || !auth.currentUser) return;
    const timeout = setTimeout(() => {
      setDoc(doc(db, "users", auth.currentUser.uid, "app", "notes"), {
        notes,
        categories,
        currentTheme,
        updatedAt: new Date().toISOString(),
      }).catch((error) => {
        console.error("Firestore kayıt hatası:", error);
        showToastRef.current?.("Notlar buluta kaydedilemedi.");
      });
    }, 500);
    return () => clearTimeout(timeout);
  }, [notes, categories, currentTheme, cloudReady]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  showToastRef.current = showToast;

  const selectTheme = (themeKey) => setCurrentTheme(themeKey);

  useEffect(() => {
    try {
      localStorage.setItem("zozis_rich_notes_v10", JSON.stringify(notes));
    } catch (e) {
      console.error("LocalStorage kaydetme hatası:", e);
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem("zozis_theme", currentTheme);
    } catch (e) {
      console.error("Tema kaydetme hatası:", e);
    }
  }, [currentTheme]);

  useEffect(() => {
    try {
      localStorage.setItem("zozis_categories", JSON.stringify(categories));
    } catch (e) {
      console.error("Klasör kaydetme hatası:", e);
    }
  }, [categories]);

  useEffect(() => {
    if (isEditing && editorRef.current) {
      editorRef.current.innerHTML = contentInput || "";
    }
  }, [isEditing, activeNote?.id]);

  useEffect(() => {
    if (!isEditing) return undefined;

    const handleSelectionChange = () => {
      const sel = window.getSelection();

      if (
        sel &&
        sel.rangeCount > 0 &&
        editorRef.current &&
        editorRef.current.contains(sel.getRangeAt(0).commonAncestorContainer)
      ) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);

    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, [isEditing]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();

        if (isEditing && activeNote) {
          handleSaveNote();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        handleCreateNoteForDay();
      } else if (e.key === "Escape") {
        if (isEditing) {
          setIsEditing(false);
        } else if (activeNote) {
          setActiveNote(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isEditing,
    activeNote,
    contentInput,
    titleInput,
    categoryInput,
    dayInput,
    tagsInput,
  ]);

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();

    if (!trimmed) return;

    const exists = categories.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase(),
    );

    if (exists) {
      showToast("Bu klasör zaten var!");
      return;
    }

    setCategories((prev) => [...prev, trimmed]);
    setNewCategoryInput("");
    showToast("Klasör eklendi!");
  };

  // SADECE EKLENEN ÖZELLİK: KLASÖR SİLME
  const handleDeleteCategory = (category, e) => {
    e?.stopPropagation();

    if (category === "Tümü" || category === "Genel") {
      showToast("Tümü ve Genel klasörleri silinemez!");
      return;
    }

    const confirmed = window.confirm(
      `"${category}" klasörünü silmek istediğinize emin misiniz?\n\nBu klasördeki notlar "Genel" klasörüne taşınacaktır.`,
    );

    if (!confirmed) return;

    setCategories((prev) => prev.filter((c) => c !== category));

    setNotes((prev) =>
      prev.map((note) =>
        note.category === category ? { ...note, category: "Genel" } : note,
      ),
    );

    if (selectedCategory === category) {
      setSelectedCategory("Tümü");
    }

    showToast(`"${category}" klasörü silindi!`);
  };

  const handleDayClick = (day) => {
    setSelectedDay(selectedDay === day.id ? null : day.id);
  };

  const handleCreateNoteForDay = (dayId = null) => {
    const targetDayId =
      dayId || selectedDay || DAYS_OF_WEEK[currentDayIndex - 1].id;

    const targetDay =
      DAYS_OF_WEEK.find((d) => d.id === targetDayId) || DAYS_OF_WEEK[0];

    const defaultCategory =
      selectedCategory !== "Tümı" && selectedCategory !== "Tümü"
        ? selectedCategory
        : "Genel";

    const newNote = {
      id: Date.now().toString(),
      title: `${targetDay.name} Notu`,
      content: "",
      category: defaultCategory,
      tags: [],
      isPinned: false,
      isFavorite: false,
      isArchived: false,
      isDeleted: false,
      dayId: targetDay.id,
      date: getTodayStr(),
    };

    savedRangeRef.current = null;
    setNotes((prev) => [newNote, ...prev]);
    setTitleInput(newNote.title);
    setContentInput(newNote.content);
    setCategoryInput(newNote.category);
    setDayInput(newNote.dayId);
    setTagsInput("");
    setActiveNote(newNote);
    setIsEditing(true);

    showToast("Yeni not oluşturuldu! (Kısayol: Ctrl+S)");
  };

  const handleOpenNote = (note) => {
    savedRangeRef.current = null;
    setActiveNote(note);
    setTitleInput(note.title || "");
    setContentInput(note.content || "");
    setCategoryInput(note.category || "Genel");
    setDayInput(note.dayId || "mon");
    setTagsInput((note.tags || []).join(", "));
    setIsEditing(false);
  };

  const handleSaveNote = () => {
    if (!activeNote) return;

    const latestHtml = editorRef.current
      ? editorRef.current.innerHTML
      : contentInput;

    const formattedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));

    const updatedNote = {
      ...activeNote,
      title: titleInput || "Başlıksız Not",
      content: latestHtml,
      category: categoryInput,
      dayId: dayInput,
      tags: formattedTags,
    };

    setContentInput(latestHtml);

    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? updatedNote : n)),
    );

    setActiveNote(updatedNote);
    setIsEditing(false);

    showToast("Not kaydedildi!");
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    const sel = window.getSelection();

    if (!sel || !editor) return;

    const currentRange = sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
    const isInsideEditor = (range) =>
      range && editor.contains(range.commonAncestorContainer);
    const rangeToRestore = isInsideEditor(currentRange)
      ? currentRange.cloneRange()
      : isInsideEditor(savedRangeRef.current)
        ? savedRangeRef.current.cloneRange()
        : null;

    if (!rangeToRestore) {
      const endRange = document.createRange();
      endRange.selectNodeContents(editor);
      endRange.collapse(false);
      savedRangeRef.current = endRange.cloneRange();
      sel.removeAllRanges();
      sel.addRange(endRange);
      return;
    }

    sel.removeAllRanges();
    sel.addRange(rangeToRestore);
    savedRangeRef.current = rangeToRestore.cloneRange();
  };

  const focusEditor = () => {
    const editor = editorRef.current;

    if (!editor) return;

    editor.focus();
    restoreSelection();
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setContentInput(editorRef.current.innerHTML);
    }
  };

  const applyFormat = (command, value = null) => {
    focusEditor();

    document.execCommand(command, false, value);

    handleEditorInput();
  };

  const clearFormatting = () => {
    focusEditor();

    document.execCommand("removeFormat", false, null);
    document.execCommand("unlink", false, null);

    const sel = window.getSelection();

    if (sel && sel.toString().length > 0) {
      const plainText = sel.toString();
      document.execCommand("insertText", false, plainText);
    } else if (editorRef.current) {
      const plain = stripHtml(editorRef.current.innerHTML);
      editorRef.current.innerText = plain;
    }

    handleEditorInput();

    showToast("Biçimlendirme temizlendi!");
  };

  const insertHtmlAtCursor = (html) => {
    focusEditor();

    const sel = window.getSelection();

    const currentRange = sel?.rangeCount ? sel.getRangeAt(0) : null;
    if (currentRange && editorRef.current?.contains(currentRange.commonAncestorContainer)) {
      const range = currentRange;

      range.deleteContents();

      const el = document.createElement("div");
      el.innerHTML = html;

      const frag = document.createDocumentFragment();

      let node;
      let lastNode;

      while ((node = el.firstChild)) {
        lastNode = frag.appendChild(node);
      }

      range.insertNode(frag);

      if (lastNode) {
        range.setStartAfter(lastNode);
        range.collapse(true);

        sel.removeAllRanges();
        sel.addRange(range);
        savedRangeRef.current = range.cloneRange();
      }
    } else if (editorRef.current) {
      editorRef.current.innerHTML += html;
    }

    handleEditorInput();
  };

  const insertImageFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Lütfen geçerli bir görsel dosyası seçin!");
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const src = e.target.result;

      const imgTag = `<div style="margin: 12px 0;"><img src="${src}" alt="Yüklenen Görsel" style="max-width: 100%; border-radius: 12px; border: 2.5px solid #0f172a; box-shadow: 4px 4px 0px 0px #0f172a;" /></div><div><br></div>`;

      insertHtmlAtCursor(imgTag);

      showToast("Görsel eklendi!");
    };

    reader.readAsDataURL(file);
  };

  const handleDropImage = (e) => {
    e.preventDefault();

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      insertImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast("Tarayıcınız sesli dikte özelliğini desteklemiyor.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      showToast("Ses kaydı durduruldu.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "tr-TR";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
      showToast("Dinleniyor... Konuşabilirsiniz.");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;

      insertHtmlAtCursor(`<span>${escapeHtml(transcript)} </span>`);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      showToast("Ses algılanamadı veya izin verilmedi.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    recognition.start();
  };

  const insertHeading2 = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "Büyük Başlık";

    insertHtmlAtCursor(
      `<h2 style="font-size: 1.5rem; font-weight: 900; margin: 14px 0 8px 0; color: #0f172a; border-bottom: 2px solid #0f172a; padding-bottom: 4px;">${escapeHtml(
        text,
      )}</h2><div><br></div>`,
    );
  };

  const insertHeading3 = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "Alt Başlık";

    insertHtmlAtCursor(
      `<h3 style="font-size: 1.2rem; font-weight: 800; margin: 10px 0; color: #0f172a;">${escapeHtml(
        text,
      )}</h3><div><br></div>`,
    );
  };

  const insertUnorderedList = () => {
    insertHtmlAtCursor(
      `<ul style="list-style-type: disc; padding-left: 24px; margin: 8px 0;"><li>Madde 1</li><li>Madde 2</li></ul><div><br></div>`,
    );
  };

  const insertOrderedList = () => {
    insertHtmlAtCursor(
      `<ol style="list-style-type: decimal; padding-left: 24px; margin: 8px 0;"><li>Sıralı Adım 1</li><li>Sıralı Adım 2</li></ol><div><br></div>`,
    );
  };

  const insertQuote = () => {
    const sel = window.getSelection();

    const text =
      sel && sel.toString() ? sel.toString() : "Buraya alıntı metni yazın...";

    insertHtmlAtCursor(
      `<blockquote style="border-left: 4px solid #0f172a; padding-left: 12px; font-style: italic; margin: 10px 0; color: #334155; background: #f8fafc; padding: 8px 12px; border-radius: 0 8px 8px 0;">"${escapeHtml(
        text,
      )}"</blockquote><div><br></div>`,
    );
  };

  const insertCalloutBox = () => {
    insertHtmlAtCursor(
      `<div style="background-color: #fef08a; border: 2px solid #0f172a; padding: 12px; border-radius: 12px; margin: 10px 0; font-weight: bold; color: #0f172a; display: flex; align-items: center; gap: 8px;">💡 <span>Önemli Not Kutusu</span></div><div><br></div>`,
    );
  };

  const insertCodeSpan = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "kod_bloğu";

    insertHtmlAtCursor(
      `<code style="background-color: #f1f5f9; color: #e11d48; padding: 2px 6px; border-radius: 6px; font-family: monospace; border: 1.5px solid #0f172a; font-weight: bold;">${escapeHtml(
        text,
      )}</code>&nbsp;`,
    );
  };

  const insertCheckbox = () => {
    insertHtmlAtCursor(
      `<div style="display: flex; align-items: center; gap: 8px; margin: 6px 0;"><input type="checkbox" style="width: 18px; height: 18px;" /><span>Yapılacak Görev</span></div><div><br></div>`,
    );
  };

  const insertLink = () => {
    const sel = window.getSelection();

    const selectedText = sel && sel.toString();

    const url = window.prompt("Link adresini girin:", "https://");

    if (!url) return;

    if (selectedText) {
      focusEditor();

      document.execCommand("createLink", false, url);
    } else {
      insertHtmlAtCursor(
        `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #047857; text-decoration: underline; font-weight: bold;">${escapeHtml(
          url,
        )}</a>&nbsp;`,
      );
    }

    handleEditorInput();
  };

  const insertTable = () => {
    insertHtmlAtCursor(
      `<table style="width: 100%; border-collapse: collapse; border: 2.5px solid #0f172a; margin: 10px 0;"><thead style="background-color: #0f172a; color: white;"><tr><th style="padding: 8px; text-align: left; border: 1px solid #334155;">Başlık 1</th><th style="padding: 8px; text-align: left; border: 1px solid #334155;">Başlık 2</th></tr></thead><tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1;">Satır 1</td><td style="padding: 8px; border: 1px solid #cbd5e1;">Satır 2</td></tr></tbody></table><div><br></div>`,
    );
  };

  const insertDivider = () => {
    insertHtmlAtCursor(
      `<hr style="margin: 14px 0; border: none; border-top: 2.5px solid #0f172a;" />`,
    );
  };

  const highlightSelection = () => {
    applyFormat("hiliteColor", "#fef08a");
  };

  const handleExportTextFile = () => {
    if (!activeNote) return;

    const plainContent = stripHtml(activeNote.content);

    const dayObj = DAYS_OF_WEEK.find((d) => d.id === activeNote.dayId);

    const fileText = `====================================
BAŞLIK: ${activeNote.title}
KATEGORİ: ${activeNote.category}
GÜN: ${dayObj?.name || "Belirtilmedi"}
TARİH: ${activeNote.date || getTodayStr()}
ETİKETLER: ${(activeNote.tags || []).join(", ")}
====================================

${plainContent}
`;

    const blob = new Blob([fileText], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `${activeNote.title.replace(
      /[^a-zA-Z0-9-çğıöşüÇĞİÖŞÜ]/g,
      "_",
    )}.txt`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Not .txt olarak indirildi!");
  };

  const handleExportAllTXT = () => {
    const dataStr = JSON.stringify(notes, null, 2);

    const blob = new Blob([dataStr], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const downloadAnchor = document.createElement("a");

    downloadAnchor.setAttribute("href", url);

    downloadAnchor.setAttribute("download", `zozis_backup_data.txt`);

    document.body.appendChild(downloadAnchor);

    downloadAnchor.click();

    downloadAnchor.remove();

    URL.revokeObjectURL(url);

    showToast("Tüm veri TXT yedeği olarak indirildi!");
  };

  const handleImportFile = (e) => {
    const fileReader = new FileReader();

    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");

      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);

          if (Array.isArray(parsed)) {
            setNotes(parsed);

            showToast("Yedek başarıyla yüklendi!");
          } else {
            showToast("Geçersiz yedek dosyası yapısı!");
          }
        } catch {
          showToast("Yedek dosyası okunamadı!");
        }
      };
    }
  };

  const handleMoveToTrash = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: true } : n)),
    );

    if (activeNote?.id === id) {
      setActiveNote(null);
    }

    showToast("Not çöp kutusuna taşındı.");
  };

  const handleRestore = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: false } : n)),
    );

    showToast("Not geri yüklendi!");
  };

  const handlePermanentDelete = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) => prev.filter((n) => n.id !== id));

    if (activeNote?.id === id) {
      setActiveNote(null);
    }

    showToast("Not kalıcı olarak silindi.");
  };

  const handleTogglePin = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isPinned: !n.isPinned,
            }
          : n,
      ),
    );
  };

  const handleToggleFavorite = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isFavorite: !n.isFavorite,
            }
          : n,
      ),
    );
  };

  const handleToggleArchive = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isArchived: !n.isArchived,
            }
          : n,
      ),
    );
  };

  const filteredNotes = notes
    .filter((note) => {
      if (activeTab === "trash") {
        return note.isDeleted;
      }

      if (note.isDeleted) {
        return false;
      }

      if (activeTab === "favorites" && !note.isFavorite) {
        return false;
      }

      if (activeTab === "archive" && !note.isArchived) {
        return false;
      }

      if (activeTab === "all" && note.isArchived) {
        return false;
      }

      if (selectedCategory !== "Tümü" && note.category !== selectedCategory) {
        return false;
      }

      if (selectedDay && note.dayId !== selectedDay) {
        return false;
      }

      const query = searchQuery.toLowerCase();

      const plainText = stripHtml(note.content).toLowerCase();

      return (
        note.title.toLowerCase().includes(query) ||
        plainText.includes(query) ||
        note.tags?.some((t) => t.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return Number(b.id) - Number(a.id);
      }

      if (sortBy === "oldest") {
        return Number(a.id) - Number(b.id);
      }

      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }

      return 0;
    });

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);

  const unpinnedNotes = filteredNotes.filter((n) => !n.isPinned);

  const getWordCount = (html) => {
    const text = stripHtml(html).trim();

    return text ? text.split(/\s+/).filter(Boolean).length : 0;
  };

  const getCharCount = (html) => {
    return stripHtml(html).length;
  };

  const toolbarGroups = [
    {
      group: "text-format",
      items: [
        {
          label: "Kalın (Bold)",
          icon: <Bold className="w-4 h-4" />,
          action: () => applyFormat("bold"),
        },
        {
          label: "İtalik (Italic)",
          icon: <Italic className="w-4 h-4" />,
          action: () => applyFormat("italic"),
        },
        {
          label: "Altı Çizili",
          icon: <UnderlineIcon className="w-4 h-4" />,
          action: () => applyFormat("underline"),
        },
        {
          label: "Üstü Çizili",
          icon: <Strikethrough className="w-4 h-4" />,
          action: () => applyFormat("strikeThrough"),
        },
        {
          label: "Vurgula",
          icon: <Highlighter className="w-4 h-4" />,
          action: highlightSelection,
        },
      ],
    },
    {
      group: "headings",
      items: [
        {
          label: "Büyük Başlık (H2)",
          icon: <Heading2 className="w-4 h-4" />,
          action: insertHeading2,
        },
        {
          label: "Alt Başlık (H3)",
          icon: <Heading className="w-4 h-4" />,
          action: insertHeading3,
        },
      ],
    },
    {
      group: "alignments",
      items: [
        {
          label: "Sola Hizala",
          icon: <AlignLeft className="w-4 h-4" />,
          action: () => applyFormat("justifyLeft"),
        },
        {
          label: "Ortala",
          icon: <AlignCenter className="w-4 h-4" />,
          action: () => applyFormat("justifyCenter"),
        },
        {
          label: "Sağa Hizala",
          icon: <AlignRight className="w-4 h-4" />,
          action: () => applyFormat("justifyRight"),
        },
      ],
    },
    {
      group: "lists-and-blocks",
      items: [
        {
          label: "Maddeli Liste",
          icon: <List className="w-4 h-4" />,
          action: insertUnorderedList,
        },
        {
          label: "Sıralı Liste",
          icon: <ListOrdered className="w-4 h-4" />,
          action: insertOrderedList,
        },
        {
          label: "Görev Kutusu",
          icon: <CheckSquare className="w-4 h-4" />,
          action: insertCheckbox,
        },
        {
          label: "Alıntı",
          icon: <Quote className="w-4 h-4" />,
          action: insertQuote,
        },
        {
          label: "Uyarı Kutusu",
          icon: <AlertCircle className="w-4 h-4" />,
          action: insertCalloutBox,
        },
        {
          label: "Kod Satırı",
          icon: <Code className="w-4 h-4" />,
          action: insertCodeSpan,
        },
        {
          label: "Bağlantı",
          icon: <LinkIcon className="w-4 h-4" />,
          action: insertLink,
        },
        {
          label: "Tablo Ekle",
          icon: <Table className="w-4 h-4" />,
          action: insertTable,
        },
        {
          label: "Yatay Çizgi",
          icon: <Minus className="w-4 h-4" />,
          action: insertDivider,
        },
      ],
    },
    {
      group: "media-tools",
      items: [
        {
          label: "Görsel Yükle",
          icon: <ImageIcon className="w-4 h-4" />,
          action: () => imageInputRef.current?.click(),
        },
        {
          label: isRecording ? "Kaydı Durdur" : "Sesle Dikte Et",
          icon: isRecording ? (
            <MicOff className="w-4 h-4 text-rose-600 animate-pulse" />
          ) : (
            <Mic className="w-4 h-4" />
          ),
          action: toggleSpeechRecognition,
        },
      ],
    },
    {
      group: "actions",
      items: [
        {
          label: "Biçimlendirmeyi Temizle",
          icon: <Eraser className="w-4 h-4" />,
          action: clearFormatting,
        },
      ],
    },
  ];

  const renderNoteCard = (note) => {
    const dayObj = DAYS_OF_WEEK.find((d) => d.id === note.dayId);

    const previewText = stripHtml(note.content);

    return (
      <div
        key={note.id}
        onClick={() => handleOpenNote(note)}
        className={`group bg-white rounded-2xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] transition-all duration-200 cursor-pointer flex justify-between ${
          viewMode === "grid"
            ? "p-4 flex-col h-full"
            : "p-3 flex-row items-center gap-4"
        }`}
      >
        <div className={viewMode === "list" ? "flex-1 min-w-0" : ""}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-black text-sm text-slate-900 line-clamp-1 group-hover:text-amber-500 transition-colors">
              {note.title}
            </h4>

            {viewMode === "grid" && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => handleTogglePin(note.id, e)}
                  title={note.isPinned ? "Sabitlemeyi Kaldır" : "Üste Sabitle"}
                  className={`p-1 rounded-md border border-slate-900 transition-transform active:scale-90 ${
                    note.isPinned
                      ? "bg-amber-300 text-slate-900"
                      : "bg-slate-100 text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Pin className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(note.id, e)}
                  title={
                    note.isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"
                  }
                  className={`p-1 rounded-md border border-slate-900 transition-transform active:scale-90 ${
                    note.isFavorite
                      ? "bg-amber-300 text-slate-900"
                      : "bg-slate-100 text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Star className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-600 line-clamp-2 mb-3 whitespace-pre-wrap">
            {previewText || "İçerik yok..."}
          </p>

          <div className="flex flex-wrap gap-1 mb-2">
            {note.tags?.slice(0, 3).map((t, i) => (
              <span
                key={i}
                className={`text-[9px] font-black ${themeConfig.tagBg} text-slate-900 px-1.5 py-0.5 rounded-md border border-slate-900`}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div
          className={
            viewMode === "list" ? "flex items-center gap-4 shrink-0" : ""
          }
        >
          <div className="flex items-center justify-between pt-2 border-t-2 border-slate-900 gap-2">
            <span className="text-[10px] font-black text-slate-700 uppercase">
              {dayObj?.short || "GÜN"} • {note.category}
            </span>

            <div className="flex items-center gap-1">
              {note.isDeleted ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleRestore(note.id, e)}
                    className="p-1 bg-emerald-300 hover:bg-emerald-400 text-slate-900 rounded-md border border-slate-900"
                    title="Geri Yükle"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handlePermanentDelete(note.id, e)}
                    className="p-1 bg-rose-400 hover:bg-rose-500 text-white rounded-md border border-slate-900"
                    title="Kalıcı Sil"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleToggleArchive(note.id, e)}
                    className={`p-1 rounded-md border border-slate-900 ${
                      note.isArchived
                        ? "bg-amber-300 text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:text-slate-900"
                    }`}
                    title={note.isArchived ? "Arşivden Çıkar" : "Arşive Kaldır"}
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleMoveToTrash(note.id, e)}
                    className="p-1 bg-rose-200 hover:bg-rose-400 text-slate-900 rounded-md border border-slate-900"
                    title="Çöp Kutusuna Taşı"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`min-h-screen ${themeConfig.bgMain} text-slate-900 font-sans p-2 sm:p-4 md:p-8 flex flex-col items-center relative overflow-x-hidden transition-colors duration-300`}
    >
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && insertImageFile(e.target.files[0])
        }
        className="hidden"
      />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce bg-slate-900 text-white px-5 py-3 rounded-2xl border-3 border-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 font-black text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="w-full max-w-6xl mb-8 text-center relative">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
          <div className="flex-1" />

          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-1 drop-shadow-[3px_3px_0px_rgba(255,255,255,1)]">
              ZOZIS NOTES
            </h1>

            <p className="text-xs md:text-sm font-black text-slate-800 uppercase tracking-widest">
              Haftalık Planlayıcı & Zengin Metin Editörü
            </p>
          </div>

          <div className="flex-1 flex justify-end">
            <div className="bg-white p-2 rounded-2xl border-3 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-2">
              <Palette className="w-4 h-4 text-slate-900" />

              <div className="flex gap-1.5 flex-wrap max-w-[180px] justify-end">
                {Object.keys(THEMES).map((themeKey) => (
                  <button
                    key={themeKey}
                    type="button"
                    onClick={() => selectTheme(themeKey)}
                    title={`${THEMES[themeKey].name} Teması`}
                    className={`w-5 h-5 rounded-full border-2 border-slate-900 transition-transform ${
                      THEMES[themeKey].accent
                    } ${
                      currentTheme === themeKey
                        ? "scale-125 ring-2 ring-slate-900"
                        : "hover:scale-110"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setShowCustomization((value) => !value)} className="bg-white border-2 border-slate-900 rounded-xl px-4 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">{showCustomization ? "Özelleştirmeyi Kapat" : "Not Yolunu Özelleştir"}</button>
          <AppDownloadLink compact />
        </div>
        {showCustomization && <div className="mx-auto max-w-3xl bg-white border-3 border-slate-900 rounded-2xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
          <div><p className="text-xs font-black mb-2">Yazı boyutu</p><div className="flex gap-1">{[["small", "Küçük"], ["normal", "Normal"], ["large", "Büyük"]].map(([value, label]) => <button key={value} type="button" onClick={() => setFontSize(value)} className={`text-[10px] font-bold px-2 py-1 rounded border border-slate-900 ${fontSize === value ? themeConfig.accent : "bg-slate-100"}`}>{label}</button>)}</div></div>
          <div><p className="text-xs font-black mb-2">Odak modu</p><button type="button" onClick={() => setFocusMode((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${focusMode ? "bg-amber-300" : "bg-slate-100"}`}>{focusMode ? "Açık" : "Kenar panelini gizle"}</button></div>
          <div><p className="text-xs font-black mb-2">Hareketler</p><button type="button" onClick={() => setReduceMotion((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${reduceMotion ? "bg-sky-200" : "bg-slate-100"}`}>{reduceMotion ? "Animasyonlar kapalı" : "Animasyonları azalt"}</button></div>
          <div><p className="text-xs font-black mb-2">Kart yoğunluğu</p><button type="button" onClick={() => setCardDensity((value) => value === "compact" ? "comfortable" : "compact")} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${cardDensity === "compact" ? "bg-amber-300" : "bg-slate-100"}`}>{cardDensity === "compact" ? "Kompakt" : "Rahat"}</button></div>
          <div><p className="text-xs font-black mb-2">Kontrast</p><button type="button" onClick={() => setHighContrast((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${highContrast ? "bg-amber-300" : "bg-slate-100"}`}>{highContrast ? "Yüksek" : "Normal"}</button></div>
        </div>}

        <div className="relative mt-6 w-full max-w-full overflow-x-auto pb-3">
          <div className="relative flex min-w-[560px] items-center justify-between max-w-4xl mx-auto px-4">
          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-3 bg-slate-900 z-0 rounded-full"></div>

          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1 bg-white z-0"></div>

          {DAYS_OF_WEEK.map((day) => {
            const dayNotes = notes.filter(
              (n) => !n.isDeleted && n.dayId === day.id,
            );

            const hasNotes = dayNotes.length > 0;

            const isSelected = selectedDay === day.id;

            const isToday = day.index === currentDayIndex;

            const isPast = day.index < currentDayIndex;

            const isFuture = day.index > currentDayIndex;

            return (
              <div
                key={day.id}
                onClick={() => handleDayClick(day)}
                className="relative z-10 flex flex-col items-center cursor-pointer group transition-all"
              >
                <div
                  className={`mb-3 px-2.5 py-1 rounded-xl border-2 border-slate-900 text-[10px] md:text-[11px] font-black transition-all ${
                    isToday
                      ? "bg-amber-300 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                      : isFuture
                        ? "bg-sky-200 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                        : "bg-emerald-300 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                  }`}
                >
                  {hasNotes ? `${dayNotes.length} Not` : "Boş"}
                </div>

                <div
                  className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl border-3 border-slate-900 flex items-center justify-center transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] ${
                    isToday
                      ? "bg-amber-300"
                      : isFuture
                        ? "bg-sky-200"
                        : "bg-emerald-300"
                  }`}
                >
                  {isToday && (
                    <Star className="text-slate-900 w-6 h-6 md:w-7 md:h-7 fill-amber-400" />
                  )}

                  {isPast && (
                    <Check className="text-slate-900 w-6 h-6 md:w-7 md:h-7 stroke-[3]" />
                  )}

                  {isFuture && (
                    <Calendar className="text-slate-900 w-5 h-5 md:w-6 md:h-6" />
                  )}
                </div>

                <span
                  className={`mt-2 text-[10px] md:text-xs font-black tracking-wider ${
                    isSelected
                      ? "text-slate-900 underline underline-offset-4 decoration-4"
                      : "text-slate-900"
                  }`}
                >
                  {day.name}
                </span>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      <div
        style={{ zoom: fontSize === "small" ? 0.9 : fontSize === "large" ? 1.15 : 1 }}
        className={`w-full max-w-6xl ${themeConfig.bgInner} ${highContrast ? "contrast-125 saturate-125" : ""} ${reduceMotion ? "[&_*]:!transition-none [&_*]:!animate-none" : ""} border-4 border-slate-900 rounded-2xl sm:rounded-3xl shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] overflow-hidden flex flex-col lg:flex-row min-h-[70vh] transition-colors duration-300`}
      >
        <div
          className={`${focusMode ? "hidden" : "w-full lg:w-64 lg:shrink-0"} border-b-4 lg:border-b-0 lg:border-r-4 border-slate-900 p-3 sm:p-5 ${themeConfig.bgMain} flex flex-col justify-between transition-colors duration-300`}
        >
          <div>
            <div className="flex items-center gap-2 font-black text-xl mb-6 text-slate-900">
              <Folder className="text-slate-900 w-6 h-6" />
              ZOZIS PANEL
            </div>

            <button
              type="button"
              onClick={() => handleCreateNoteForDay()}
              className={`w-full ${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 font-black text-sm py-3 px-4 rounded-2xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-0.5 flex items-center justify-center gap-2 mb-6 active:translate-x-0.5 active:translate-y-0.5 transition-all`}
            >
              <Plus className="w-4 h-4 stroke-[3]" />

              {selectedDay
                ? `${DAYS_OF_WEEK.find((d) => d.id === selectedDay)?.name} İçin`
                : "Not Ekle"}
            </button>

            <div className="space-y-2 mb-6">
              <span className="text-[10px] font-black text-slate-800 tracking-wider block mb-1 uppercase">
                GÖRÜNÜMLER
              </span>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSelectedDay(null);
                }}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "all" && !selectedDay
                    ? `${themeConfig.accent} shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]`
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                📋 Tüm Notlar
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "favorites"
                    ? "bg-amber-300 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Star className="text-slate-900 w-4 h-4" />
                Favoriler
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("archive")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "archive"
                    ? "bg-sky-200 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Archive className="w-4 h-4" />
                Arşiv
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("trash")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "trash"
                    ? "bg-rose-300 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Trash2 className="w-4 h-4" />
                Çöp Kutusu
              </button>
            </div>

            <div className="space-y-2 mb-6">
              <span className="text-[10px] font-black text-slate-800 tracking-wider block mb-1 uppercase">
                KLASÖRLER
              </span>

              {/* KLASÖRLER */}
              {categories.map((cat) => (
                <div
                  key={cat}
                  className={`w-full text-left font-black text-xs px-3 py-2.5 rounded-xl border-2 border-slate-900 flex items-center justify-between transition-all ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                      : "bg-white text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="flex-1 text-left"
                  >
                    {cat}
                  </button>

                  {/* SADECE Tümü ve Genel dışındaki klasörlerde silme butonu */}
                  {cat !== "Tümü" && cat !== "Genel" && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCategory(cat, e)}
                      title={`"${cat}" klasörünü sil`}
                      className="ml-2 p-1 rounded-md bg-rose-200 text-slate-900 border border-slate-900 hover:bg-rose-400 transition-all active:scale-90"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}

              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="Yeni klasör adı..."
                  className="flex-1 min-w-0 px-3 py-2 bg-white border-2 border-slate-900 rounded-xl text-xs font-black outline-none"
                />

                <button
                  type="button"
                  onClick={handleAddCategory}
                  title="Klasör Ekle"
                  className={`shrink-0 p-2 rounded-xl border-2 border-slate-900 ${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 transition-all active:scale-95`}
                >
                  <FolderPlus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t-3 border-slate-900 space-y-2">
            <button
              type="button"
              onClick={handleExportAllTXT}
              title="Tüm notlarınızı TXT yedek dosyası olarak indirir"
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-black text-xs py-2 px-3 rounded-xl border-2 border-slate-900 flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Verileri İndir (.TXT)
            </button>

            <label
              title="Daha önce indirdiğiniz metin yedeğini geri yükleyin"
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-black text-xs py-2 px-3 rounded-xl border-2 border-slate-900 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Yedek Yükle
              <input
                type="file"
                accept=".txt,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="min-w-0 flex-1 p-3 sm:p-6 flex flex-col justify-between">
          {activeNote ? (
            <div className="min-w-0 bg-white p-3 sm:p-6 rounded-2xl border-3 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] flex-1 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 pb-4 border-b-3 border-slate-900 gap-3">
                {isEditing ? (
                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="Not Başlığı..."
                      className="font-black text-xl text-slate-900 w-full outline-none border-b-2 border-slate-900 pb-1"
                    />

                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      title="Notun kaydedileceği klasör"
                      className="shrink-0 bg-white border-2 border-slate-900 rounded-xl px-3 py-2 text-xs font-black outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                    >
                      {categories
                        .filter((c) => c !== "Tümü")
                        .map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                    </select>
                  </div>
                ) : (
                  <h2 className="font-black text-2xl text-slate-900">
                    {activeNote.title}
                  </h2>
                )}

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      title="Değişiklikleri Kaydet (Ctrl+S)"
                      className={`${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 font-black text-xs px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center gap-1.5 transition-colors`}
                    >
                      <Save className="w-4 h-4" />
                      Kaydet
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      title="Notu Düzenle"
                      className="bg-amber-300 text-slate-900 font-black text-xs px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center gap-1.5 hover:bg-amber-400 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                      Düzenle
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleExportTextFile}
                    className="bg-sky-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-sky-300 transition-colors"
                    title="Sadece Bu Notu .txt İndir"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNote(null)}
                    title="Pencereyi Kapat (Esc)"
                    className="bg-slate-100 text-slate-900 font-black text-xs p-2 rounded-xl border-2 border-slate-900 hover:bg-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="sticky top-0 z-20 flex items-center gap-1 mb-4 p-1.5 bg-slate-50 border-2 border-slate-900 rounded-2xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] overflow-x-auto">
                  {toolbarGroups.map((group, groupIdx) => (
                    <div
                      key={group.group}
                      className="flex items-center gap-0.5"
                    >
                      {groupIdx > 0 && (
                        <div className="h-5 w-[1.5px] bg-slate-300 mx-1 rounded-full shrink-0" />
                      )}

                      {group.items.map((tool, toolIdx) => (
                        <button
                          key={toolIdx}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={tool.action}
                          title={tool.label}
                          className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 active:bg-slate-300 rounded-lg transition-all active:scale-95 shrink-0"
                        >
                          {tool.icon}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              <div
                className="flex-1 min-h-[300px]"
                onDrop={handleDropImage}
                onDragOver={handleDragOver}
              >
                {isEditing ? (
                  <div
                    ref={editorRef}
                    contentEditable
                    onInput={handleEditorInput}
                    className="w-full h-full p-4 border-2 border-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-amber-400 overflow-y-auto min-h-[250px]"
                  />
                ) : (
                  <div
                    className="prose max-w-none text-slate-800 font-medium"
                    dangerouslySetInnerHTML={{
                      __html: activeNote.content,
                    }}
                  />
                )}
              </div>

              <div className="mt-4 pt-4 border-t-2 border-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                <div className="flex items-center gap-4 text-slate-700">
                  <span>Kategori: {activeNote.category}</span>

                  <span className="bg-amber-200 px-2 py-0.5 rounded border border-slate-900">
                    Sözcük:{" "}
                    {getWordCount(
                      isEditing ? contentInput : activeNote.content,
                    )}
                  </span>

                  <span className="bg-sky-200 px-2 py-0.5 rounded border border-slate-900">
                    Karakter:{" "}
                    {getCharCount(
                      isEditing ? contentInput : activeNote.content,
                    )}
                  </span>
                </div>

                <div className="flex gap-1">
                  {activeNote.tags?.map((t, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-200 px-2 py-0.5 rounded border border-slate-900 text-[10px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-900" />

                  <input
                    type="text"
                    placeholder="Not ara veya #etiket..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-white border-2 border-slate-900 rounded-xl text-xs font-black outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                  />
                </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border-2 border-slate-900 rounded-xl px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] outline-none"
                  >
                    <option value="newest">En Yeni</option>
                    <option value="oldest">En Eski</option>
                    <option value="title">A-Z Başlık</option>
                  </select>

                  <div className="flex border-2 border-slate-900 rounded-xl bg-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      title="Izgara Görünümü"
                      className={`p-2 ${
                        viewMode === "grid" ? themeConfig.accent : "bg-white"
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      title="Liste Görünümü"
                      className={`p-2 border-l-2 border-slate-900 ${
                        viewMode === "list" ? themeConfig.accent : "bg-white"
                      }`}
                    >
                      <ListFilter className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {pinnedNotes.length > 0 && (
                  <div className="mb-6">
                    <span className="text-xs font-black uppercase text-slate-800 tracking-wider mb-3 block">
                      📌 Sabitlenmiş Notlar
                    </span>

                    <div
                      className={
                        viewMode === "grid"
                          ? `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cardDensity === "compact" ? "gap-2" : "gap-4"}`
                          : "flex flex-col gap-3"
                      }
                    >
                      {pinnedNotes.map(renderNoteCard)}
                    </div>
                  </div>
                )}

                {unpinnedNotes.length > 0 && (
                  <div>
                    {pinnedNotes.length > 0 && (
                      <span className="text-xs font-black uppercase text-slate-800 tracking-wider mb-3 block">
                        📋 Diğer Notlar
                      </span>
                    )}

                    <div
                      className={
                        viewMode === "grid"
                          ? `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cardDensity === "compact" ? "gap-2" : "gap-4"}`
                          : "flex flex-col gap-3"
                      }
                    >
                      {unpinnedNotes.map(renderNoteCard)}
                    </div>
                  </div>
                )}

                {filteredNotes.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-64 border-3 border-dashed border-slate-900 rounded-2xl bg-white/50 p-6 text-center">
                    <Sparkles className="w-8 h-8 text-slate-900 mb-2" />

                    <p className="font-black text-sm text-slate-900">
                      Hiç not bulunamadı!
                    </p>

                    <p className="text-xs font-semibold text-slate-600 mt-1">
                      Aramayı değiştirmeyi veya yeni bir not eklemeyi deneyin.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
