import { useId } from "react";
export function Illustration({
  kind = "leaf",
  className = "",
}: {
  kind?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={className}
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "leaf" && (
        <>
          <path d="M79 144C80 99 31 75 30 18c43 8 58 45 49 91C81 65 111 26 142 17c4 57-31 88-63 105" />
          <path d="M79 131 43 41m36 79 48-80M47 50l16 8-4 21M54 70l15 6-3 20m51-40-19 9 3 20m-2-2 17-10" />
        </>
      )}
      {kind === "wheat" && (
        <>
          <path d="M79 153V36M79 130c-32-5-39-21-40-38 20 4 33 15 40 38Zm0-28c-29-4-36-22-35-36 19 6 29 18 35 36Zm0-28c-24-7-29-20-28-33 14 4 24 15 28 33Zm0-22c-15-15-13-32 0-47 12 15 15 31 0 47Zm0 78c32-5 39-21 40-38-20 4-33 15-40 38Zm0-28c29-4 36-22 35-36-19 6-29 18-35 36Zm0-28c24-7 29-20 28-33-14 4-24 15-28 33Z" />
        </>
      )}
      {kind === "matka" && (
        <>
          <path d="M53 40h54l-8 25c42 29 30 77-19 79-49-2-61-50-19-79Z" />
          <ellipse cx="80" cy="40" rx="28" ry="8" />
          <path d="M50 82c20 10 41 10 60 0M42 98c25 12 51 12 76 0M43 114c26 12 48 12 74 0m-69-17 9 12 10-8 12 12 12-11 11 7 9-12M80 27c-20-17 17-15 2-28" />
        </>
      )}
      {kind === "sun" && (
        <>
          <circle cx="80" cy="80" r="32" />
          <path d="M80 7v24m0 98v24M7 80h24m98 0h24M28 28l17 17m70 70 17 17M28 132l17-17m70-70 17-17M53 10l9 22m36 96 9 22M10 53l22 9m96 36 22 9M10 107l22-9m96-36 22-9M53 150l9-22m36-96 9-22" />
          <path d="M65 78h1m28 0h1M66 91q14 14 28 0" />
        </>
      )}
      {kind === "cloud" && (
        <path d="M24 125c30-26 8-33 4-50C-3 56 21 25 42 41 34 7 75 6 82 29c10-23 46-15 42 8 35-7 39 28 17 40 23 15 5 47-20 32-23 7-21 22-11 39-33-16-32-37-16-47 8-7 15-18 6-26-10-9-22 5-11 11M43 41c20-8 26 14 12 20-11 2-14-9-7-12M31 77c22-5 15 18 34 28M118 39c-17-5-25 12-17 20" />
      )}
      {kind === "thali" && (
        <>
          <ellipse cx="80" cy="94" rx="72" ry="47" />
          <ellipse cx="80" cy="91" rx="63" ry="37" />
          <ellipse cx="80" cy="103" rx="31" ry="17" />
          <path d="m62 103 4 1m14-7 4 1m8 12 4 1m-21 0 2 1" />
          {[35, 64, 94, 123].map((x, i) => (
            <g key={x}>
              <ellipse
                cx={x}
                cy={i === 0 || i === 3 ? 76 : 65}
                rx="15"
                ry="9"
              />
              <path
                d={`M${x - 15} ${i === 0 || i === 3 ? 76 : 65}q0 25 30 0`}
              />
            </g>
          ))}
          <path d="M48 34c-13-14 10-15 0-28m30 28c-13-14 10-15 0-28m30 28c-13-14 10-15 0-28" />
        </>
      )}
      {kind === "cow" && (
        <>
          <path d="M42 57c13-17 62-20 77 0l7 42-13 5-3 38h-12l-5-37H63l-3 37H47l-1-39-13-18m86-28c27-15 30 29 20 35m-10-10 9 12" />
          <path d="M23 49c-14-12-11-30 1-35l2 21 19-1 5-21c12 13 10 26-2 35l7 30-18 22-23-17Zm-3-6C0 33 0 56 18 57m32-14c27-14 22 15 5 15M20 75c10-7 21-6 32 1M27 57h1m13 0h1M27 84h1m13 0h1M67 51c-5 22 13 32 25 21s1-25-6-26M68 105v10m8-10v11" />
          <path d="M9 145h139M3 130l7 14 8-19m116 2 4 17 9-10" />
        </>
      )}
      {kind === "lamp" && (
        <>
          <path d="M80 0v30M55 40h50l30 76c-28 16-82 16-110 0Zm0 0q25-24 50 0M48 59h64M40 79h80M33 99h94M68 39l-9 86m33-86 9 86M80 40v88" />
          <circle cx="80" cy="99" r="8" />
        </>
      )}
      {kind === "cart" && (
        <>
          <path d="M25 70h108l-12 37H39Zm9 0-9-29m94 29 9-29M42 78l5 24m17-24 3 24m18-24-3 24m24-24-7 24M20 109h123" />
          <circle cx="50" cy="126" r="20" />
          <circle cx="116" cy="126" r="20" />
          <path d="M50 106v40m-20-20h40m46-20v40m-20-20h40" />
        </>
      )}
      {kind === "flower" && (
        <>
          <defs>
            <path id={id} d="M80 56c-22-14-20-44 0-45 20 1 22 31 0 45Z" />
          </defs>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <use key={a} href={`#${id}`} transform={`rotate(${a} 80 74)`} />
          ))}
          <circle cx="80" cy="74" r="19" />
          <path d="M80 94v66m0-13c-29 0-40-15-38-29 24-3 34 15 38 29m0-12c27 0 37-16 35-28-23 0-32 12-35 28" />
        </>
      )}
    </svg>
  );
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand ${compact ? "compact" : ""}`}>
      <svg viewBox="0 0 150 40" aria-hidden="true">
        <g fill="currentColor">
          <path d="M65 33 100 5l35 28-5 4-30-24-30 24Z" />
          <path d="M77 28h5v12h-5zm41 0h5v12h-5zm-21-5h7v7h-7z" />
          <path d="M34 36V19h5v17l12 4H20Z" />
          <path d="M19 24C0 25 3 10 15 10 12-3 31-3 36 6c12-13 29 0 22 9 15 9-5 23-19 13Z" />
        </g>
        <path d="M5 39h135" stroke="currentColor" />
      </svg>
      <span>
        Aapnu
        <br />
        Aanganu
      </span>
      <small>GUJARATI THALI & FARM CAFÉ</small>
    </span>
  );
}
