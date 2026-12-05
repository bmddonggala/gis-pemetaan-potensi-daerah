//import component Header
import Header from "../components/App/Header";

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {

    return (
        <>
            <div className="min-h-screen bg-gray-100">
                <Header />
                {/* Konten di flow normal. Tidak absolute. */}
                <main className="min-h-[calc(100vh-72px)]">
                    {children}
                </main>
            </div>

        </>
    )
}

export default AppLayout
