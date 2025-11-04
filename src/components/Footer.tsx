export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white py-6 dark:border-gray-700 dark:bg-gray-800">
      <div className="mx-auto max-w-2xl px-4">
        <div className="flex flex-col items-center justify-center gap-3 text-center text-sm text-gray-600 dark:text-gray-400">
          <p className="font-medium">ScreenFlow - Web Screen Recorder</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://oumashu.top"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              🌐 oumashu.top
            </a>
            <a
              href="mailto:wanghongxiang23@gmail.com"
              className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              📧 wanghongxiang23@gmail.com
            </a>
            <a
              href="https://x.com/Rollkey4"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              𝕏 @Rollkey4
            </a>
          </div>
          <p className="text-xs opacity-75">
            © {new Date().getFullYear()} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

