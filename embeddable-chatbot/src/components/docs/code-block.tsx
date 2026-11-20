import { Highlight, Prism } from 'prism-react-renderer';
import { MorphCopyButton } from '@/components/ui/morph-copy-button';
import { cn } from '@/lib/utils';

// prism-react-renderer ships without a shell grammar; this one covers what the
// docs show: commands, flags, strings and comments.
if (!Prism.languages.bash) {
  Prism.languages.bash = {
    comment: { pattern: /(^|[^\\])#.*/, lookbehind: true },
    string: { pattern: /"(?:\\[\s\S]|[^"\\])*"|'[^']*'/, greedy: true },
    builtin: /\b(?:curl|npm|npx|pnpm|node|echo|export|cd|git|python3?)\b/,
    parameter: { pattern: /(^|\s)--?[a-zA-Z][\w-]*/, lookbehind: true },
    punctuation: /[\\|&;<>(){}]/,
  };
}

export type CodeLanguage = 'markup' | 'tsx' | 'bash' | 'python' | 'json' | 'javascript';

// One palette per theme, chosen with `dark:` so the block follows the page's
// theme with no JS and no hydration mismatch. Only a handful of hues: terracotta
// for structure, green for strings, blue for values, grey for everything else.
const TOKEN_CLASS: Record<string, string> = {
  comment: 'text-neutral-400 italic dark:text-neutral-500',
  prolog: 'text-neutral-400 dark:text-neutral-500',
  doctype: 'text-neutral-400 dark:text-neutral-500',
  keyword: 'text-[#b94518] dark:text-[#ff9a70]',
  builtin: 'text-[#b94518] dark:text-[#ff9a70]',
  tag: 'text-[#b94518] dark:text-[#ff9a70]',
  'class-name': 'text-[#b94518] dark:text-[#ff9a70]',
  string: 'text-emerald-700 dark:text-emerald-400',
  'attr-value': 'text-emerald-700 dark:text-emerald-400',
  'template-string': 'text-emerald-700 dark:text-emerald-400',
  number: 'text-sky-700 dark:text-sky-300',
  boolean: 'text-sky-700 dark:text-sky-300',
  constant: 'text-sky-700 dark:text-sky-300',
  'attr-name': 'text-amber-700 dark:text-amber-300',
  property: 'text-amber-700 dark:text-amber-300',
  parameter: 'text-amber-700 dark:text-amber-300',
  function: 'text-neutral-950 dark:text-white',
  punctuation: 'text-neutral-500 dark:text-neutral-500',
  operator: 'text-neutral-500 dark:text-neutral-400',
};

// Prism lists nested types outer to inner (['tag', 'attr-name']); the innermost wins.
function tokenClass(types: string[]): string | undefined {
  for (let i = types.length - 1; i >= 0; i--) if (TOKEN_CLASS[types[i]]) return TOKEN_CLASS[types[i]];
  return undefined;
}

// An empty theme: colour comes from the classes above, not inline styles.
const NO_THEME = { plain: {}, styles: [] };

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage | (string & {});
  fileName?: string;
  className?: string;
}

export function CodeBlock({ code, language = 'bash', fileName, className }: CodeBlockProps) {
  const text = code.replace(/\n$/, '');

  // Without a file name the copy button floats in the corner. It is 24px tall and sits 16px
  // from the top, which centers it on the first line of code (py-4 plus half of leading-6),
  // so it lines up on one-line and multi-line blocks alike. pr-12 keeps code from running under it.
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 font-mono text-[13px] dark:border-neutral-800 dark:bg-neutral-900/50',
        className
      )}
    >
      {fileName ? (
        <div className="flex h-10 items-center justify-between border-b border-neutral-200 pl-4 pr-2 dark:border-neutral-800">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">{fileName}</span>
          <MorphCopyButton textToCopy={text} variant="ghost" size="xs" />
        </div>
      ) : (
        <MorphCopyButton
          textToCopy={text}
          variant="ghost"
          size="xs"
          iconOnly
          label="Copy code"
          className="absolute right-3 top-4 z-10"
        />
      )}

      <Highlight code={text} language={language} theme={NO_THEME}>
        {({ tokens, getTokenProps }) => (
          <pre
            className={cn(
              'overflow-x-auto px-4 py-4 leading-6 text-neutral-800 dark:text-neutral-200',
              !fileName && 'pr-12'
            )}
          >
            <code>
              {tokens.map((line, i) => (
                <div key={i} className="min-h-6 whitespace-pre">
                  {line.map((token, k) => {
                    const { children, key: _k } = getTokenProps({ token });
                    return (
                      <span key={k} className={tokenClass(token.types)}>
                        {children}
                      </span>
                    );
                  })}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
}
