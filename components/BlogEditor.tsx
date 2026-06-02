"use client";

import { ChangeEvent, useRef, useState } from "react";
import {
  Bold,
  Eye,
  Image as ImageIcon,
  Italic,
  LinkIcon,
  List,
  ListOrdered,
  Palette,
  Quote,
  Save
} from "lucide-react";
import { markdownToHtml } from "@/lib/markdown";

type EditorAction = "bold" | "italic" | "ul" | "ol" | "quote" | "link" | "image" | "color";

const headingOptions = [
  { value: "", label: "본문" },
  { value: "#", label: "H1" },
  { value: "##", label: "H2" },
  { value: "###", label: "H3" },
  { value: "####", label: "H4" },
  { value: "#####", label: "H5" },
  { value: "######", label: "H6" }
];

export function BlogEditor() {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [body, setBody] = useState("");
  const [textColor, setTextColor] = useState("#d94f1d");
  const [uploadingImage, setUploadingImage] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  function replaceSelection(nextText: string) {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const updated = `${body.slice(0, start)}${nextText}${body.slice(end)}`;
    setBody(updated);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start, start + nextText.length);
    });
  }

  function selectedText(fallback = "내용을 입력하세요") {
    const textarea = textareaRef.current;
    if (!textarea) {
      return fallback;
    }
    return body.slice(textarea.selectionStart, textarea.selectionEnd) || fallback;
  }

  function applyHeading(prefix: string) {
    const textarea = textareaRef.current;
    if (!textarea || !prefix) {
      return;
    }

    const start = textarea.selectionStart;
    const lineStart = body.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const lineEndIndex = body.indexOf("\n", start);
    const lineEnd = lineEndIndex === -1 ? body.length : lineEndIndex;
    const currentLine = body.slice(lineStart, lineEnd).replace(/^#{1,6}\s+/, "");
    const nextLine = `${prefix} ${currentLine || "소제목"}`;
    const updated = `${body.slice(0, lineStart)}${nextLine}${body.slice(lineEnd)}`;
    setBody(updated);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + nextLine.length);
    });
  }

  function applyFormat(action: EditorAction) {
    const selected = selectedText();

    if (action === "bold") replaceSelection(`**${selected}**`);
    if (action === "italic") replaceSelection(`*${selected}*`);
    if (action === "ul") replaceSelection(selected.split("\n").map((line) => `- ${line || "항목"}`).join("\n"));
    if (action === "ol") replaceSelection(selected.split("\n").map((line, index) => `${index + 1}. ${line || "항목"}`).join("\n"));
    if (action === "quote") replaceSelection(selected.split("\n").map((line) => `> ${line || "인용문"}`).join("\n"));
    if (action === "color") replaceSelection(`[color=${textColor}]${selected}[/color]`);

    if (action === "link") {
      const url = window.prompt("연결할 주소를 입력하세요.", "https://");
      if (url) {
        replaceSelection(`[${selectedText("링크")}](${url})`);
      }
    }

    if (action === "image") imageInputRef.current?.click();
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setUploadingImage(true);
    setMessage("");

    const formData = new FormData();
    formData.set("image", file);
    const response = await fetch("/api/admin/blog-images", {
      method: "POST",
      body: formData
    });

    setUploadingImage(false);

    if (!response.ok) {
      setState("error");
      setMessage("이미지를 업로드하지 못했습니다. 10MB 이하의 이미지 파일인지 확인해 주세요.");
      return;
    }

    const payload = (await response.json()) as { url: string };
    replaceSelection(`\n![${file.name.replace(/\.[^.]+$/, "")}](${payload.url})\n`);
  }

  return (
    <form
      className="panel card form-grid"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        setState("saving");
        setMessage("");

        const response = await fetch("/api/admin/blog-posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: formData.get("title"),
            slug: formData.get("slug"),
            excerpt: formData.get("excerpt"),
            body: formData.get("body"),
            status: formData.get("status"),
            visibility: formData.get("visibility")
          })
        });

        if (!response.ok) {
          setState("error");
          setMessage("글을 저장하지 못했습니다. 제목, 요약, 본문을 확인해 주세요.");
          return;
        }

        form.reset();
        setBody("");
        setState("saved");
        setMessage("블로그 글을 저장했습니다.");
      }}
    >
      <div className="grid two">
        <div className="field">
          <label htmlFor="title">제목</label>
          <input id="title" name="title" required placeholder="중학생 듣기 실력, 집에서 이렇게 확인하세요" />
        </div>
        <div className="field">
          <label htmlFor="slug">주소</label>
          <input id="slug" name="slug" placeholder="비워두면 제목으로 자동 생성" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="excerpt">목록 요약</label>
        <input id="excerpt" name="excerpt" required placeholder="글 목록에서 먼저 보일 짧은 소개문" />
      </div>
      <div className="grid two align-start">
        <div className="field">
          <label htmlFor="body">본문</label>
          <div className="editor-toolbar" aria-label="본문 서식">
            <select
              aria-label="제목 크기"
              defaultValue=""
              onChange={(event) => {
                applyHeading(event.target.value);
                event.currentTarget.value = "";
              }}
            >
              {headingOptions.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button type="button" title="굵게" onClick={() => applyFormat("bold")}>
              <Bold size={17} />
            </button>
            <button type="button" title="기울임" onClick={() => applyFormat("italic")}>
              <Italic size={17} />
            </button>
            <button type="button" title="글머리 목록" onClick={() => applyFormat("ul")}>
              <List size={17} />
            </button>
            <button type="button" title="번호 목록" onClick={() => applyFormat("ol")}>
              <ListOrdered size={17} />
            </button>
            <button type="button" title="인용" onClick={() => applyFormat("quote")}>
              <Quote size={17} />
            </button>
            <button type="button" title="링크" onClick={() => applyFormat("link")}>
              <LinkIcon size={17} />
            </button>
            <button type="button" title="이미지" onClick={() => applyFormat("image")}>
              <ImageIcon size={17} />
            </button>
            <input ref={imageInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={uploadImage} />
            <label className="color-tool" title="글자 색상">
              <Palette size={17} />
              <input aria-label="글자 색상" type="color" value={textColor} onChange={(event) => setTextColor(event.target.value)} />
            </label>
            <button type="button" title="선택한 글자에 색상 적용" onClick={() => applyFormat("color")}>
              색상
            </button>
          </div>
          {uploadingImage ? <p className="status-pill orange">이미지 업로드 중</p> : null}
          <textarea
            ref={textareaRef}
            id="body"
            name="body"
            required
            rows={16}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="본문을 작성하세요. 위 도구로 제목 크기, 색상, 이미지, 링크를 넣을 수 있습니다."
          />
          <p className="muted compact">버튼으로 넣은 서식은 저장 시 Markdown으로 보관되고, 공개 글에서는 보기 좋게 변환됩니다.</p>
        </div>
        <div className="field">
          <label>
            <Eye size={16} /> 미리보기
          </label>
          <div className="markdown-preview blog-body" dangerouslySetInnerHTML={{ __html: markdownToHtml(body || "미리보기가 여기에 표시됩니다.") }} />
        </div>
      </div>
      <div className="grid two">
        <div className="field">
          <label htmlFor="status">상태</label>
          <select id="status" name="status" defaultValue="draft">
            <option value="draft">임시 저장</option>
            <option value="published">공개</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="visibility">공개 범위</label>
          <select id="visibility" name="visibility" defaultValue="public">
            <option value="public">전체 공개</option>
            <option value="members">로그인 회원만</option>
          </select>
        </div>
      </div>
      <button className="btn primary" type="submit" disabled={state === "saving"}>
        <Save size={18} /> {state === "saving" ? "저장 중" : "글 저장"}
      </button>
      {message ? <p className={`status-pill ${state === "error" ? "orange" : "green"}`}>{message}</p> : null}
    </form>
  );
}
