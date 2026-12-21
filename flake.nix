{
  description = "Interactive desktop mockup development environment";

  inputs = {
    nixpkgs.url = "https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.zst";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.nodejs
            pkgs.python3
          ];

          shellHook = ''
            echo "new-desktop-mockup dev shell"
            echo "  npm start   # http://127.0.0.1:4173"
            echo "  npm test    # state tests"
            echo "  npm run check"
          '';
        };
      });
    };
}
