"use client";

import clsx from "clsx";
import React from "react";

export function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md";
  },
) {
  const { className, variant = "primary", size = "md", ...rest } = props;
  const base =
    "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-white disabled:pointer-events-none disabled:opacity-60";
  const variants: Record<string, string> = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700",
    secondary:
      "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-zinc-200",
    ghost: "text-zinc-900 hover:bg-zinc-100",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
  };
  const sizes: Record<string, string> = {
    sm: "h-9 px-3 text-sm",
    md: "h-11 px-4 text-sm",
  };
  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      {...rest}
    />
  );
}

export function Input(
  props: React.InputHTMLAttributes<HTMLInputElement> & { label?: string },
) {
  const { className, label, id, ...rest } = props;
  const inputId = id ?? (label ? label.toLowerCase().replaceAll(" ", "-") : undefined);
  return (
    <label className="grid gap-1.5 text-sm">
      {label ? <span className="text-zinc-700">{label}</span> : null}
      <input
        id={inputId}
        className={clsx(
          "h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none ring-emerald-500 focus:ring-2",
          className,
        )}
        {...rest}
      />
    </label>
  );
}

export function Select(
  props: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string },
) {
  const { className, label, children, ...rest } = props;
  return (
    <label className="grid gap-1.5 text-sm">
      {label ? <span className="text-zinc-700">{label}</span> : null}
      <select
        className={clsx(
          "h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none ring-emerald-500 focus:ring-2",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
    </label>
  );
}

export function Card({
  title,
  children,
  right,
  className,
  variant = "default",
}: {
  title?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "dark";
}) {
  const base =
    variant === "dark"
      ? "rounded-2xl border border-emerald-900/30 bg-zinc-900 p-5 shadow-sm"
      : "rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm";
  const titleClass =
    variant === "dark" ? "text-sm font-semibold text-emerald-300" : "text-sm font-semibold text-zinc-900";
  return (
    <div className={clsx(base, className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className={titleClass}>{title}</div>
          {right ? <div className="shrink-0">{right}</div> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function Badge({
  children,
  color = "zinc",
}: {
  children: React.ReactNode;
  color?: "zinc" | "emerald" | "amber" | "rose" | "blue";
}) {
  const colors: Record<string, string> = {
    zinc: "bg-zinc-100 text-zinc-700 border-zinc-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        colors[color],
      )}
    >
      {children}
    </span>
  );
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/50 px-4 py-3">
          <div className="font-semibold text-zinc-900">{title}</div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
