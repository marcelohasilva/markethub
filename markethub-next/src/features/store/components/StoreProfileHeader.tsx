type StoreProfileHeaderProps = {
    storeBanner?: string | null;
};

const StoreProfileHeader = ({
    storeBanner,
}: StoreProfileHeaderProps) => {
    return (
        <div className="relative z-10 overflow-hidden rounded-2xl bg-[#5B34E8]">
            <div
                className="relative aspect-[4/1] w-full"
                style={
                    storeBanner
                        ? {
                              backgroundImage: `url(${storeBanner})`,
                              backgroundPosition: "center",
                              backgroundSize: "cover",
                          }
                        : undefined
                }
            />
        </div>
    );
};

export default StoreProfileHeader;
