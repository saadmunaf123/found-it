const LostFooter = () => {
    return (
        <div className="mx-auto mt-8 flex max-w-5xl flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-2">
                <span className="h-px w-7 bg-[#D9C8B2]" />
                <span className="font-tag text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C8173]">
                    FoundIt · Campus Registry
                </span>
                <span className="h-px w-7 bg-[#D9C8B2]" />
            </div>
            <p className="text-xs text-[#A49A8D]">
                Every item deserves a way home.
            </p>
        </div>
    );
}

export default LostFooter;