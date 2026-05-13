import type { ApiModule } from "@/types/storefront";

type ApiModuleCardProps = {
  module: ApiModule;
};

export const ApiModuleCard = ({ module }: ApiModuleCardProps) => {
  const Icon = module.icon;

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <h4 className="flex items-center gap-2 font-semibold text-slate-900">
        <Icon size={18} className="text-emerald-700" />
        {module.title}
      </h4>
      <ul className="mt-3 space-y-2 text-xs text-slate-700 sm:text-sm">
        {module.endpoints.map((endpoint) => (
          <li key={endpoint} className="rounded-md bg-slate-50 px-2 py-1 font-mono">
            {endpoint}
          </li>
        ))}
      </ul>
    </div>
  );
};
