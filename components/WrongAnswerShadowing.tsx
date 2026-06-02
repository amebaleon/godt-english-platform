"use client";

import { useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

type Result = {
  recognizedText: string;
  score: number;
  passed: boolean;
  missingWords: string[];
};

export function WrongAnswerShadowing({
  assignmentId,
  questionId,
  script
}: {
  assignmentId: string;
  questionId: string;
  script: string;
}) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [state, setState] = useState<"idle" | "recording" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function start() {
    setMessage("");
    setResult(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audio = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const formData = new FormData();
        formData.set("assignmentId", assignmentId);
        formData.set("questionId", questionId);
        formData.set("script", script);
        formData.set("audio", audio, "shadowing.webm");

        setState("sending");
        const response = await fetch("/api/student/shadowing/transcribe", {
          method: "POST",
          body: formData
        }).catch(() => null);

        if (!response?.ok) {
          setState("error");
          setMessage("녹음을 확인하지 못했습니다. 마이크 권한과 OpenAI 설정을 확인해 주세요.");
          return;
        }

        const payload = (await response.json()) as Result;
        setResult(payload);
        setState("done");
      };

      recorder.start();
      setState("recording");
    } catch {
      setState("error");
      setMessage("마이크 권한을 허용해 주세요.");
    }
  }

  function stop() {
    recorderRef.current?.stop();
  }

  return (
    <div className="shadowing-box">
      <p className="muted compact">다시 읽을 문장</p>
      <strong>{script}</strong>
      <div className="toolbar">
        {state === "recording" ? (
          <button className="btn dark" type="button" onClick={stop}>
            <Square size={17} /> 녹음 끝내기
          </button>
        ) : (
          <button className="btn primary" type="button" onClick={start} disabled={state === "sending"}>
            <Mic size={17} /> 다시 읽기
          </button>
        )}
        {state === "sending" ? <span className="status-pill orange">채점 중</span> : null}
      </div>
      {message ? <p className="status-pill orange">{message}</p> : null}
      {result ? (
        <div className="paper-strip">
          <strong>{result.score}점 · {result.passed ? "통과" : "다시 연습"}</strong>
          <p className="muted">인식된 문장: {result.recognizedText || "-"}</p>
          {result.missingWords.length > 0 ? <p className="muted">놓친 단어: {result.missingWords.join(", ")}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
