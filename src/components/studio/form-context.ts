"use client";
import { createContext } from "react";

type FormContext = {
  errors: Record<string, string>;
  /** Dipanggil ImageUpload: +1 saat mulai, -1 saat selesai */
  countUploads: (change: 1 | -1) => void;
  markChanged: () => void;
};

export const FormContext = createContext<FormContext>({ errors: {}, countUploads() {}, markChanged() {} });
