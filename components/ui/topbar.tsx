export default function Topbar() {
    return (
        <header className="flex h-16 items-center justify-end border-b px-5 sm:px-7.5 border-[#dce5f1] bg-[#ffffff]">
            <div className='flex font-sans items-center gap-5 text-sm text-[#798ba6]'>
                <span>Hello, User</span>
                <span aria-hidden="true" className="h-[22px] border-l border-[#dce5f1]" />
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf0ff] text-xs font-medium text-[#214cdf]" aria-label="User">U</span>
            </div>
        </header>
    )
}