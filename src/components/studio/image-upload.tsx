"use client";
import Image from "next/image";
import { useContext, useState, type ChangeEvent } from "react";
import { completeUpload, createUpload } from "@/actions/media";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, type ImageType, type StudioImage } from "@/lib/images";
import { FormContext } from "./form-context";

type Upload = { key: string; name: string; percent: number; error?: string };

/** fetch tidak memberi progress upload, jadi dipakai XMLHttpRequest */
function put(url: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status === 200 ? resolve() : reject(new Error(`Storage ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("Storage tidak terjangkau"));
    xhr.send(file);
  });
}

function problem(file: File) {
  if (!(file.type in IMAGE_TYPES)) return "Use a JPEG, PNG, WebP or AVIF image";
  if (file.size > MAX_IMAGE_BYTES) return "Use an image under 8 MB";
  return file.size ? undefined : "This file is empty";
}

type Props = {
  name: string;
  label: string;
  /** Label isian teks di bawah gambar, misalnya "Caption" */
  textLabel: string;
  images: StudioImage[];
  max?: number;
  enabled: boolean;
};

export function ImageUpload({ name, label, textLabel, images: initial, max = 1, enabled }: Props) {
  const { errors, countUploads, markChanged } = useContext(FormContext);
  const [images, setImages] = useState(initial);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const active = uploads.filter((u) => !u.error).length;
  const room = max - images.length - active;

  const patch = (key: string, change: Partial<Upload>) =>
    setUploads((list) => list.map((u) => (u.key === key ? { ...u, ...change } : u)));
  function change(update: (list: StudioImage[]) => StudioImage[]) {
    setImages(update);
    markChanged();
  }

  /** `previous` menjaga urutan tampil sama dengan urutan pilihan, walau selesainya acak */
  async function upload(file: File, previous: Promise<void>) {
    const key = crypto.randomUUID();
    const error = problem(file);
    setUploads((list) => [...list, { key, name: file.name, percent: 0, error }]);
    if (error) return;
    countUploads(1);
    try {
      const { id, uploadUrl } = await createUpload({
        name: file.name.slice(-200),
        type: file.type as ImageType,
        size: file.size,
      });
      await put(uploadUrl, file, (percent) => patch(key, { percent }));
      const image = await completeUpload(id);
      await previous;
      if (!image) return patch(key, { error: "This file isn’t a valid image" });
      change((list) => [...list, { ...image, text: "" }]);
      setUploads((list) => list.filter((u) => u.key !== key));
    } catch (error) {
      console.error(error);
      patch(key, { error: "The upload didn’t finish. Choose the file again" });
    } finally {
      countUploads(-1);
    }
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = ""; // supaya file yang sama bisa dipilih lagi
    setUploads((list) => list.filter((u) => !u.error));
    let previous = Promise.resolve();
    for (const file of files.slice(0, room)) previous = upload(file, previous);
    for (const file of files.slice(room)) {
      const error = max === 1 ? "Only one image fits here" : `Only ${max} images fit here`;
      setUploads((list) => [...list, { key: crypto.randomUUID(), name: file.name, percent: 0, error }]);
    }
  }

  return (
    <div className="field" role="group" aria-label={label}>
      <b>{label}</b>
      <input type="hidden" name={name} value={JSON.stringify(images.map(({ id, text }) => ({ id, text })))} />
      {images.map((image, i) => (
        <div className="shot" key={image.id}>
          <Image src={image.url} width={image.width} height={image.height} alt={image.text} sizes="300px" />
          <input
            className="f"
            aria-label={`${textLabel} ${max > 1 ? i + 1 : ""}`.trim()}
            placeholder={textLabel}
            maxLength={300}
            value={image.text}
            onChange={(e) => {
              const text = e.target.value;
              change((list) => list.map((x) => (x.id === image.id ? { ...x, text } : x)));
            }}
          />
          <div>
            {i > 0 ? (
              <button
                type="button"
                className="quiet"
                onClick={() => change((list) => list.toSpliced(i - 1, 2, list[i], list[i - 1]))}
              >
                Move up
              </button>
            ) : (
              <span />
            )}
            <button type="button" className="danger" onClick={() => change((list) => list.filter((x) => x.id !== image.id))}>
              Remove
            </button>
          </div>
        </div>
      ))}
      {uploads.map((u) => (
        <div className="shot" key={u.key}>
          <div>
            <span className="file">{u.name}</span>
            {!u.error && <span>{u.percent < 100 ? `Uploading, ${u.percent}%` : "Checking"}</span>}
          </div>
          {u.error ? (
            <p className="error" role="alert">
              {u.error}
            </p>
          ) : (
            <span className="prog">
              <i style={{ width: `${u.percent}%` }} />
            </span>
          )}
        </div>
      ))}
      {!enabled ? (
        <small>Image storage isn’t set up yet.</small>
      ) : (
        room > 0 && (
          <label className="drop">
            <u>{max > 1 ? "Choose images" : "Choose an image"}</u> or drop {max > 1 ? "them" : "it"} here
            <input
              type="file"
              aria-label={`Upload ${label.toLowerCase()}`}
              accept={Object.keys(IMAGE_TYPES).join()}
              multiple={max > 1}
              onChange={choose}
            />
          </label>
        )
      )}
      {errors[name] && (
        <p className="error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );
}
