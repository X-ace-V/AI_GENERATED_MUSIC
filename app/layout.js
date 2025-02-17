import './globals.css';

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="bg-gradient-to-br from-purple-800 via-indigo-900 to-black text-white font-sans">
                {children}
            </body>
        </html>
    );
}