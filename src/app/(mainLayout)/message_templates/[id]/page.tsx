import MessageTemplates from "@/src/components/templates/MessageTemplates";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  if (!id) return null;

  return (
    // h-full so MessageTemplates' own lg:h-full has a height to resolve against; below
    // lg it is an ordinary block and the dashboard's scroll area handles the overflow.
    <div className="h-full">
      <MessageTemplates wabaId={id} />
    </div>
  );
};

export default page;
