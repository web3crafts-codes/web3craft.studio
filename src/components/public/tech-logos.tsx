import * as React from "react";

export function NextJsLogo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[16px] font-bold tracking-tight text-ink">
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="11" fill="#111111" />
        <path
          d="M8.5 16.5V7.5L17.2 18.8"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 7.5V13.2"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span>Next.js</span>
    </span>
  );
}

export function ReactLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-[16px] font-bold text-[#087EA4]">
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="2.1" fill="#38BDF8" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          stroke="#38BDF8"
          strokeWidth="1.4"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(60 12 12)"
          stroke="#38BDF8"
          strokeWidth="1.4"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(120 12 12)"
          stroke="#38BDF8"
          strokeWidth="1.4"
        />
      </svg>
      <span>React</span>
    </span>
  );
}

export function NodeJsLogo() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[16px] font-extrabold tracking-tight text-[#2D3732]">
      <span>node</span>
      <svg
        width="22"
        height="24"
        viewBox="0 0 24 26"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M12 1.5L22 7.2V18.8L12 24.5L2 18.8V7.2L12 1.5Z"
          fill="#539E43"
        />
        <text
          x="12"
          y="16.2"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          JS
        </text>
      </svg>
    </span>
  );
}

export function AwsLogo() {
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <span className="text-[17px] font-extrabold tracking-tight text-[#232F3E]">
        aws
      </span>
      <svg
        width="34"
        height="10"
        viewBox="0 0 36 10"
        fill="none"
        aria-hidden="true"
        className="-mt-0.5"
      >
        <path
          d="M2 2.5C11 8.5 23 8.5 32 3"
          stroke="#FF9900"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M28.5 1.8L33 2.8L30.8 6.8"
          stroke="#FF9900"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function SupabaseLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-[16px] font-bold tracking-tight text-ink">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M13.3 21.3C12.7 22.1 11.4 21.6 11.4 20.6V13.5H4.8C3.6 13.5 2.9 12.1 3.7 11.2L11.2 2.4C11.8 1.7 13.1 2.1 13.1 3.1V10.5H19.4C20.6 10.5 21.3 11.9 20.5 12.8L13.3 21.3Z"
          fill="#3ECF8E"
        />
      </svg>
      <span>supabase</span>
    </span>
  );
}

export function OpenAiLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-[16px] font-bold tracking-tight text-ink">
      <svg
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0 text-ink"
      >
        <path
          d="M12 2.5C9.9 2.5 8.1 3.8 7.5 5.6C5.6 6 4.2 7.7 4.2 9.7C4.2 10.9 4.7 12 5.5 12.8C5 14.6 5.7 16.6 7.3 17.7C8.4 18.4 9.7 18.6 10.9 18.3C11.9 19.7 13.7 20.3 15.4 19.8C17.2 19.3 18.5 17.7 18.6 15.9C20 15 20.8 13.4 20.5 11.7C20.3 10.4 19.5 9.3 18.4 8.7C18.5 6.8 17.3 5 15.5 4.4C14.3 3.2 13.2 2.5 12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <polygon
          points="12,8.5 15,10.2 15,13.8 12,15.5 9,13.8 9,10.2"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="none"
        />
      </svg>
      <span>OpenAI</span>
    </span>
  );
}
