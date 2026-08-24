"use client";

import { useEffect, useState } from "react";
import type { Content } from "@/lib/types";

function Field({ label, value, onChange, multiline=false }: { label:string; value:string; onChange:(v:string)=>void; multiline?:boolean }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? <textarea value={value} onChange={e=>onChange(e.target.value)} rows={6}/> : <input value={value} onChange={e=>onChange(e.target.value)}/>}
    </label>
  );
}

export default function AdminPanel() {
  const [logged, setLogged] = useState(false);
  const [password, setPassword] = useState("");
  const [content, setContent] = useState<Content | null>(null);
  const [status, setStatus] = useState("");
  const [uploadKind, setUploadKind] = useState<
  "video" | "model" | "resume" | "recommendation"
>("video");
  const [uploadUrl, setUploadUrl] = useState("");

  useEffect(() => {
    fetch("/api/content").then(r=>r.json()).then(setContent);
  }, []);

  async function login() {
    const r = await fetch("/api/auth", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({password})});
    if (r.ok) { setLogged(true); setPassword(""); setStatus("Logged in."); }
    else setStatus("Wrong password.");
  }

  async function save() {
    if (!content) return;
    setStatus("Saving...");
    const r = await fetch("/api/content", {method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(content)});
    const data = await r.json();
    setStatus(r.ok ? "Saved. Refresh the public site to see changes." : (data.error || "Save failed."));
  }

  async function upload(file: File) {
  setStatus("Uploading...");

  try {
    const { upload } = await import("@vercel/blob/client");

    const result = await upload(file.name, file, {
      access: "private",
      handleUploadUrl: "/api/upload",
      clientPayload: JSON.stringify({
        kind: uploadKind,
      }),
    });

    setUploadUrl(result.url);

    // Automatically connect uploaded documents
    // to the correct portfolio field.
    if (uploadKind === "resume") {
      update((c) => {
        c.contact.resumeUrl = result.url;
      });

      setStatus("CV uploaded and connected to Download Resume.");
    } else if (uploadKind === "recommendation") {
      update((c) => {
        c.contact.recommendationUrl = result.url;
      });

      setStatus("Recommendation letter uploaded and connected.");
    } else {
      setStatus(
        "Upload complete. Copy the URL into the matching project field."
      );
    }
  } catch (error) {
    setStatus(
      error instanceof Error
        ? error.message
        : "Upload failed."
    );
  }
}

  if (!logged) return (
    <main className="admin-login">
      <div className="admin-box">
        <div className="admin-logo">RB.</div>
        <h1>Portfolio Editor</h1>
        <p>Enter your admin password.</p>
        <input type="password" placeholder="Admin password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}/>
        <button onClick={login}>LOGIN</button>
        <small>{status}</small>
      </div>
    </main>
  );

  if (!content) return <main className="admin-login"><div className="admin-box">Loading...</div></main>;

  const update = (fn: (c:Content)=>void) => {
    const copy = structuredClone(content);
    fn(copy);
    setContent(copy);
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><strong>RB.</strong><span>Portfolio Editor</span></div>
        <div className="admin-actions"><button onClick={save}>SAVE CHANGES</button><a href="/" target="_blank">VIEW SITE ↗</a></div>
      </header>

      <div className="admin-container">
        <section className="admin-section">
          <h2>Hero</h2>
          <Field label="Tagline" value={content.hero.tagline} onChange={v=>update(c=>c.hero.tagline=v)}/>
          <Field label="Greeting" value={content.hero.greeting} onChange={v=>update(c=>c.hero.greeting=v)}/>
          <Field label="Role" value={content.hero.role} onChange={v=>update(c=>c.hero.role=v)}/>
          <Field label="Photo URL" value={content.hero.photo} onChange={v=>update(c=>c.hero.photo=v)}/>
        </section>

        <section className="admin-section">
          <h2>About Me</h2>
          <Field label="Quote" value={content.about.quote} onChange={v=>update(c=>c.about.quote=v)}/>
          {content.about.paragraphs.map((p,i)=><Field key={i} label={`Paragraph ${i+1}`} value={p} multiline onChange={v=>update(c=>c.about.paragraphs[i]=v)}/>)}
        </section>

        <section className="admin-section">
          <h2>Contact & Links</h2>
          <Field label="Email" value={content.contact.email} onChange={v=>update(c=>c.contact.email=v)}/>
          <Field label="Phone" value={content.contact.phone} onChange={v=>update(c=>c.contact.phone=v)}/>
          <Field label="LinkedIn URL" value={content.contact.linkedin} onChange={v=>update(c=>c.contact.linkedin=v)}/>
          <Field label="GitHub URL" value={content.contact.github} onChange={v=>update(c=>c.contact.github=v)}/>
          <Field label="Resume URL" value={content.contact.resumeUrl} onChange={v=>update(c=>c.contact.resumeUrl=v)}/>
          <Field label="Recommendation URL" value={content.contact.recommendationUrl} onChange={v=>update(c=>c.contact.recommendationUrl=v)}/>
          <Field label="Recommendation Text" value={content.contact.recommendationText} onChange={v=>update(c=>c.contact.recommendationText=v)}/>
        </section>


        <section className="admin-section">
          <h2>Section Names</h2>
          {Object.entries(content.labels).map(([key, value]) => (
            <Field key={key} label={key} value={value} onChange={v=>update(c=>c.labels[key as keyof typeof c.labels]=v)}/>
          ))}
          <Field label="My Story" value={content.story} multiline onChange={v=>update(c=>c.story=v)}/>
        </section>

        <section className="admin-section">
          <h2>Skills</h2>
          {content.skills.groups.map((g,gi)=>(
            <div className="admin-sub" key={g.name}>
              <Field label="Group name" value={g.name} onChange={v=>update(c=>c.skills.groups[gi].name=v)}/>
              <Field label="Skills (comma separated)" value={g.items.join(", ")} onChange={v=>update(c=>c.skills.groups[gi].items=v.split(",").map(x=>x.trim()).filter(Boolean))}/>
            </div>
          ))}
        </section>

        <section className="admin-section">
          <h2>Education</h2>
          {content.education.map((e,ei)=>(
            <div className="admin-sub" key={e.degree}>
              <Field label="Degree" value={e.degree} onChange={v=>update(c=>c.education[ei].degree=v)}/>
              <Field label="Institution" value={e.institution} onChange={v=>update(c=>c.education[ei].institution=v)}/>
              <Field label="Dates" value={e.dates} onChange={v=>update(c=>c.education[ei].dates=v)}/>
              <Field label="Description" value={e.description} multiline onChange={v=>update(c=>c.education[ei].description=v)}/>
              <Field label="Extra" value={e.extra} multiline onChange={v=>update(c=>c.education[ei].extra=v)}/>
              <Field label="Key areas (comma separated)" value={e.keyAreas.join(", ")} onChange={v=>update(c=>c.education[ei].keyAreas=v.split(",").map(x=>x.trim()).filter(Boolean))}/>
            </div>
          ))}
        </section>

        <section className="admin-section">
          <h2>Experience</h2>
          {content.experience.map((e,ei)=>(
            <div className="admin-sub" key={e.company}>
              <Field label="Company" value={e.company} onChange={v=>update(c=>c.experience[ei].company=v)}/>
              <Field label="Role" value={e.role} onChange={v=>update(c=>c.experience[ei].role=v)}/>
              <Field label="Location" value={e.location} onChange={v=>update(c=>c.experience[ei].location=v)}/>
              <Field label="Dates" value={e.dates} onChange={v=>update(c=>c.experience[ei].dates=v)}/>
              {e.projects.map((p,pi)=>(
                <div className="admin-project" key={p.name}>
                  <h3>{p.name}</h3>
                  <Field label="Project name" value={p.name} onChange={v=>update(c=>c.experience[ei].projects[pi].name=v)}/>
                  <Field label="Bullets (one per line)" value={(p.highlights || p.bullets || []).join("\n")} multiline onChange={v=>update(c=>{ const points=v.split("\n").filter(Boolean); if (c.experience[ei].projects[pi].bullets) c.experience[ei].projects[pi].bullets=points; else c.experience[ei].projects[pi].highlights=points; })}/>
                  <Field label="Tech (comma separated)" value={p.tech.join(", ")} onChange={v=>update(c=>c.experience[ei].projects[pi].tech=v.split(",").map(x=>x.trim()).filter(Boolean))}/>
                  <Field label="Video URL" value={p.videoUrl || ""} onChange={v=>update(c=>c.experience[ei].projects[pi].videoUrl=v)}/>
                  <Field label="Model URL" value={p.modelUrl || ""} onChange={v=>update(c=>c.experience[ei].projects[pi].modelUrl=v)}/>
                </div>
              ))}
            </div>
          ))}
        </section>


        <section className="admin-section">
          <h2>Area of Interest</h2>
          {content.interests.map((item,i)=>(
            <div className="admin-sub" key={item.name}>
              <Field label="Interest name" value={item.name} onChange={v=>update(c=>c.interests[i].name=v)}/>
              <Field label="Description" value={item.description} multiline onChange={v=>update(c=>c.interests[i].description=v)}/>
            </div>
          ))}
        </section>

        <section className="admin-section">
          <h2>Projects</h2>
          {content.projects.map((p,pi)=>(
            <div className="admin-project" key={p.name}>
              <Field label="Name" value={p.name} onChange={v=>update(c=>c.projects[pi].name=v)}/>
              <Field label="Category" value={p.category || ""} onChange={v=>update(c=>c.projects[pi].category=v)}/>
              <Field label="Description" value={p.description || ""} multiline onChange={v=>update(c=>c.projects[pi].description=v)}/>
              <Field label="Highlights (one per line)" value={(p.highlights || p.bullets || []).join("\n")} multiline onChange={v=>update(c=>{ const points=v.split("\n").filter(Boolean); if (c.projects[pi].bullets) c.projects[pi].bullets=points; else c.projects[pi].highlights=points; })}/>
              <Field label="Tech (comma separated)" value={p.tech.join(", ")} onChange={v=>update(c=>c.projects[pi].tech=v.split(",").map(x=>x.trim()).filter(Boolean))}/>
              <Field label="Live Demo URL" value={p.liveUrl || ""} onChange={v=>update(c=>c.projects[pi].liveUrl=v)}/>
              <Field label="GitHub URL" value={p.githubUrl || ""} onChange={v=>update(c=>c.projects[pi].githubUrl=v)}/>
              <Field label="Video URL" value={p.videoUrl || ""} onChange={v=>update(c=>c.projects[pi].videoUrl=v)}/>
              <Field label="Model URL" value={p.modelUrl || ""} onChange={v=>update(c=>c.projects[pi].modelUrl=v)}/>
            </div>
          ))}
        </section>

        <section className="admin-section">
          <h2>Upload Media / Models</h2>
          <p className="admin-note">Upload portfolio demo videos or model files to Vercel Blob. After upload, copy the returned URL into the matching project field above.</p>
          <div className="upload-row">
            <select
  value={uploadKind}
  onChange={(e) =>
    setUploadKind(
      e.target.value as
        | "video"
        | "model"
        | "resume"
        | "recommendation"
    )
  }
>
  <option value="video">Video</option>
  <option value="model">Model</option>
  <option value="resume">CV / Resume</option>
  <option value="recommendation">Recommendation Letter</option>
</select>
            <input
  type="file"
  accept={
    uploadKind === "video"
      ? "video/*"
      : uploadKind === "model"
        ? ".onnx,.pt,.pth,.safetensors,.bin,.joblib,.pkl,.zip,.json"
        : "application/pdf"
  }
  onChange={e => {
    const f = e.target.files?.[0];
    if (f) upload(f);
  }}
/>
          </div>
          {uploadUrl && <div className="uploaded-url"><strong>Uploaded URL</strong><input readOnly value={uploadUrl}/></div>}
          <p className="admin-note">Maximum upload size in this starter: 500 MB. Large uploads use Vercel Blob client uploads instead of sending the file through a Vercel Function.</p>
        </section>

        <div className="save-bottom"><button onClick={save}>SAVE ALL CHANGES</button><span>{status}</span></div>
      </div>
    </main>
  );
}