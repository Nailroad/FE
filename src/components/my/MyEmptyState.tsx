import Link from "next/link";

type MyEmptyStateProps = {
  title: string;
  description: string;
  href: string;
  action: string;
};

export default function MyEmptyState({ title, description, href, action }: MyEmptyStateProps) {
  return (
    <div className="px-medium flex flex-1 flex-col items-center justify-center py-10 text-center">
      <p className="typo-body1-medium">{title}</p>
      <p className="typo-body2-medium mt-1 whitespace-pre-line text-gray-600">{description}</p>
      <Link
        href={href}
        className="rounded-medium typo-caption1-semibold text-gray-0 mt-3 bg-gray-900 px-2 py-1.5"
      >
        {action}
      </Link>
    </div>
  );
}
